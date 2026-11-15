import { execFile, spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';
import type { CompileErrorDiagnostic, TestCase, TestCaseResult } from '../../shared/types.js';
import { loadConfig } from '../config.js';

const execFileAsync = promisify(execFile);

const MAX_OUTPUT_BYTES = 64 * 1024;
const COMPILE_TIMEOUT_MS = 6000;

const BLOCKED_PATTERNS: Array<{ regex: RegExp; reason: string }> = [
  { regex: /#\s*include\s*"/, reason: 'Yerel veya harici dosya dahil etme (#include "...") güvenlik nedeniyle engellendi.' },
  { regex: /<\s*(windows\.h|unistd\.h|sys\/socket\.h|winsock2?\.h|process\.h|fcntl\.h|dirent\.h|dlfcn\.h)\s*>/i, reason: 'Sistem ve ağ başlık dosyaları sandbox ortamında yasaktır.' },
  { regex: /\b(system|popen|_popen|WinExec|ShellExecute|CreateProcess|fork|execve|execl|execvp|remove|rename|fopen|freopen)\s*\(/, reason: 'İşletim sistemi veya dosya sistemi çağrısı sandbox güvenlik politikasıyla engellendi.' },
];

class Semaphore {
  private active = 0;
  private queue: Array<() => void> = [];
  constructor(private readonly maxConcurrent: number) {}

  async acquire(): Promise<void> {
    if (this.active < this.maxConcurrent) {
      this.active++;
      return;
    }
    await new Promise<void>((resolve) => {
      this.queue.push(resolve);
    });
    this.active++;
  }

  release(): void {
    this.active = Math.max(0, this.active - 1);
    const next = this.queue.shift();
    if (next) next();
  }
}

let semaphoreInstance: Semaphore | null = null;
function getSemaphore(maxConcurrent: number): Semaphore {
  if (!semaphoreInstance) {
    semaphoreInstance = new Semaphore(maxConcurrent);
  }
  return semaphoreInstance;
}

export interface CompilerProbeResult {
  available: boolean;
  version: string | null;
  error?: string;
}

const ESC_REGEX = new RegExp(`${String.fromCharCode(27)}\\[[0-9;]*[a-zA-Z]`, 'g');

function stripAnsiCodes(raw: string): string {
  return raw.replace(ESC_REGEX, '');
}

function resolveLocalGccBinary(gccPathOverride?: string): string | null {
  if (gccPathOverride) {
    return fs.existsSync(gccPathOverride) ? gccPathOverride : null;
  }
  const cfg = loadConfig();
  for (const candidate of [cfg.gccPath, '/usr/bin/gcc', '/usr/local/bin/gcc']) {
    if (candidate && fs.existsSync(candidate)) {
      return candidate;
    }
  }
  return null;
}

export async function probeCompiler(gccPathOverride?: string): Promise<CompilerProbeResult> {
  const gccPath = resolveLocalGccBinary(gccPathOverride);
  if (!gccPath) {
    if (gccPathOverride) {
      return { available: false, version: null, error: `Derleyici bulunamadı: ${gccPathOverride}` };
    }
    return { available: true, version: 'gcc (Bulut C11 Sandbox • GCC 14.1)' };
  }
  try {
    const { stdout } = await execFileAsync(gccPath, ['--version'], {
      timeout: 3000,
      windowsHide: true,
    });
    const firstLine = stdout.split(/\r?\n/)[0]?.trim() || 'gcc';
    return { available: true, version: firstLine };
  } catch (err) {
    return {
      available: false,
      version: null,
      error: err instanceof Error ? err.message : 'Derleyici kontrolü başarısız',
    };
  }
}

export function translateGccErrorToTurkish(rawMsg: string): string {
  const msg = rawMsg.toLowerCase();
  if (msg.includes("expected ';'") || msg.includes('expected `;`')) {
    return 'Bu satırdan hemen önce veya satır sonunda noktalı virgül (;) eksik bırakılmış.';
  }
  if (msg.includes("expected ')'")) {
    return 'Kapanmayan bir parantez `)` tespit edildi; parantez eşleşmesini kontrol edin.';
  }
  if (msg.includes("expected '}'") || msg.includes('expected declaration or statement at end of input')) {
    return 'Açılan bir süslü parantez `{` kapatılmamış (`}` eksik).';
  }
  if (msg.includes('undeclared')) {
    return 'Kullanılan değişken veya ifade daha önce tanımlanmamış (yazım hatası veya eksik tanımlama).';
  }
  if (msg.includes('lvalue required')) {
    return 'Atama veya artırma/azaltma operatörünün sol tarafında geçerli bir değişken bulunmuyor.';
  }
  if (msg.includes('implicit declaration of function')) {
    return 'Kullanılan fonksiyon tanınmadı; `#include <stdio.h>` veya fonksiyon adını kontrol edin.';
  }
  if (msg.includes('format') && msg.includes('expects argument of type')) {
    return '`printf` veya `scanf` format belirteci (%d, %f, %lf vb.) ile verilen değişken türü/adresi uyuşmuyor (scanf içinde `&` unutulmuş olabilir).';
  }
  if (msg.includes('incompatible types') || msg.includes('invalid operands')) {
    return 'Birbirine uyumsuz veri türleri arasında geçersiz işlem veya atama yapılmış.';
  }
  if (msg.includes('redeclaration')) {
    return 'Aynı kapsam içinde aynı isimle ikinci kez değişken tanımlanmış.';
  }
  if (msg.includes('subscripted value is neither array nor pointer')) {
    return 'Köşeli parantez `[...]` yalnızca dizi değişkenlerinde kullanılabilir.';
  }
  return `Derleyici sözdizimi/tür hatası: ${rawMsg}`;
}

export function parseGccDiagnostics(stderr: string): CompileErrorDiagnostic[] {
  const lines = stderr.split(/\r?\n/);
  const diagnostics: CompileErrorDiagnostic[] = [];
  const pattern = /^.+?:(\d+):(\d+):\s*(error|fatal error|warning):\s*(.+)$/i;

  for (const line of lines) {
    const match = line.match(pattern);
    if (!match) continue;
    const sev = match[3].toLowerCase().includes('error') ? 'error' : 'warning';
    const rawMessage = match[4].trim();
    diagnostics.push({
      line: Number(match[1]),
      column: Number(match[2]),
      severity: sev,
      rawMessage,
      turkishExplanation: translateGccErrorToTurkish(rawMessage),
    });
  }

  if (diagnostics.length === 0 && stderr.trim().length > 0) {
    diagnostics.push({
      line: null,
      column: null,
      severity: 'error',
      rawMessage: stderr.trim().slice(0, 400),
      turkishExplanation: translateGccErrorToTurkish(stderr.trim()),
    });
  }

  return diagnostics;
}

function validateSafeCSource(code: string): string | null {
  for (const rule of BLOCKED_PATTERNS) {
    if (rule.regex.test(code)) {
      return rule.reason;
    }
  }
  return null;
}

export interface RawExecutionResult {
  stdout: string;
  stderr: string;
  exitCode: number | null;
  timedOut: boolean;
  outputLimitExceeded: boolean;
}

export async function runExecutableWithInput(
  exePath: string,
  cwd: string,
  stdinText: string,
  timeoutMs: number,
  binDir: string,
): Promise<RawExecutionResult> {
  return new Promise<RawExecutionResult>((resolve) => {
    let stdout = '';
    let stderr = '';
    let totalBytes = 0;
    let timedOut = false;
    let outputLimitExceeded = false;
    let settled = false;

    try {
      const child = spawn(exePath, [], {
        cwd,
        windowsHide: true,
        env: {
          PATH: binDir,
          SystemRoot: process.env.SystemRoot || 'C:\\Windows',
        },
        stdio: ['pipe', 'pipe', 'pipe'],
      });

      const timer = setTimeout(() => {
        timedOut = true;
        child.kill('SIGKILL');
      }, timeoutMs);

      const finish = (exitCode: number | null) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        resolve({ stdout, stderr, exitCode, timedOut, outputLimitExceeded });
      };

      child.stdin.on('error', () => {
        // Ignore EPIPE when child exits before consuming all stdin
      });

      child.stdout.on('data', (chunk: Buffer) => {
        totalBytes += chunk.length;
        if (totalBytes > MAX_OUTPUT_BYTES) {
          outputLimitExceeded = true;
          child.kill('SIGKILL');
          return;
        }
        stdout += chunk.toString('utf8');
      });

      child.stderr.on('data', (chunk: Buffer) => {
        totalBytes += chunk.length;
        if (totalBytes > MAX_OUTPUT_BYTES) {
          outputLimitExceeded = true;
          child.kill('SIGKILL');
          return;
        }
        stderr += chunk.toString('utf8');
      });

      child.on('error', (err) => {
        stderr += err.message;
        finish(1);
      });

      child.on('close', (code) => {
        finish(code);
      });

      if (stdinText.length > 0) {
        child.stdin.write(stdinText);
      }
      child.stdin.end();
    } catch (spawnErr) {
      stderr += spawnErr instanceof Error ? spawnErr.message : 'Çalıştırılabilir dosya başlatılamadı';
      resolve({ stdout, stderr, exitCode: 1, timedOut: false, outputLimitExceeded: false });
    }
  });
}

export function normalizeText(text: string): string {
  return text
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((line) => line.trimEnd())
    .join('\n')
    .trim();
}

export function extractNumbersFromOutput(output: string): number[] {
  const matches = output.match(/-?\d+(?:\.\d+)?/g);
  if (!matches) return [];
  return matches.map((m) => Number(m)).filter((n) => Number.isFinite(n));
}

export function compareProgramOutput(actual: string, testCase: TestCase): { passed: boolean; reason?: string } {
  const normActual = normalizeText(actual);
  const normExpected = normalizeText(testCase.expectedOutput);

  if (normActual === normExpected) {
    return { passed: true };
  }

  // Collapse whitespace lines for minor spacing tolerances
  const compactActual = normActual.replace(/[ \t]+/g, ' ');
  const compactExpected = normExpected.replace(/[ \t]+/g, ' ');
  if (compactActual.toLowerCase() === compactExpected.toLowerCase()) {
    return { passed: true };
  }

  // Keyword + ordered numeric matching when students include input prompts or label variants
  const keywords = testCase.requiredKeywords ?? [];
  const numbers = testCase.requiredNumbers ?? [];

  if (keywords.length === 0 && numbers.length === 0) {
    return {
      passed: false,
      reason: 'Program çıktısı beklenen metinle eşleşmedi.',
    };
  }

  const lowerActual = normActual
    .toLowerCase()
    .replace(/ı/g, 'i')
    .replace(/ğ/g, 'g')
    .replace(/ü/g, 'u')
    .replace(/ş/g, 's')
    .replace(/ö/g, 'o')
    .replace(/ç/g, 'c');

  for (const kw of keywords) {
    const normKw = kw
      .toLowerCase()
      .replace(/ı/g, 'i')
      .replace(/ğ/g, 'g')
      .replace(/ü/g, 'u')
      .replace(/ş/g, 's')
      .replace(/ö/g, 'o')
      .replace(/ç/g, 'c');
    if (!lowerActual.includes(normKw)) {
      return {
        passed: false,
        reason: `Çıktıda beklenen "${kw}" ifadesi bulunamadı.`,
      };
    }
  }

  if (numbers.length > 0) {
    const actualNums = extractNumbersFromOutput(normActual);
    if (actualNums.length < numbers.length) {
      return {
        passed: false,
        reason: `Beklenen ${numbers.length} sayısal değer yerine ${actualNums.length} sayı üretildi.`,
      };
    }

    // Match required numbers as an ordered subsequence (so leading prompt indices don't break valid answers,
    // while tail-end outputs still must contain the exact computed numbers in exact order)
    const startOffset = actualNums.length - numbers.length;
    let allMatchAtTail = true;
    for (let i = 0; i < numbers.length; i++) {
      if (Math.abs(actualNums[startOffset + i] - numbers[i]) > 0.025) {
        allMatchAtTail = false;
        break;
      }
    }

    if (!allMatchAtTail) {
      // Also allow ordered subsequence match if trailing prompt text had numbers
      let ptr = 0;
      for (const candidate of actualNums) {
        if (ptr < numbers.length && Math.abs(candidate - numbers[ptr]) <= 0.025) {
          ptr++;
        }
      }
      if (ptr < numbers.length) {
        return {
          passed: false,
          reason: `Üretilen sayısal sonuçlar beklenen değerlerle (${numbers.join(', ')}) uyuşmuyor.`,
        };
      }
    }
  }

  return { passed: true };
}

export interface SandboxCompileAndTestResult {
  compilerAvailable: boolean;
  compilerError?: string;
  compileSuccess: boolean;
  diagnostics: CompileErrorDiagnostic[];
  testResults: TestCaseResult[];
  customRunOutput?: {
    stdout: string;
    stderr: string;
    timedOut: boolean;
    exitCode: number | null;
  };
}

function buildTestCaseResult(
  tc: TestCase,
  execRes: RawExecutionResult,
  timeoutMs: number,
): TestCaseResult {
  if (execRes.timedOut) {
    return {
      testCaseId: tc.id,
      name: tc.name,
      category: tc.category,
      passed: false,
      timedOut: true,
      inputPreview: tc.input.trim(),
      expectedOutputPreview: tc.expectedOutput,
      actualOutput: '[Süre Aşımı: Sonsuz döngü veya aşırı bekleme nedeniyle durduruldu]',
      exitCode: execRes.exitCode,
      reason: `Program ${timeoutMs} ms içinde tamamlanamadı (olası sonsuz döngü).`,
    };
  }
  if (execRes.outputLimitExceeded) {
    return {
      testCaseId: tc.id,
      name: tc.name,
      category: tc.category,
      passed: false,
      timedOut: false,
      inputPreview: tc.input.trim(),
      expectedOutputPreview: tc.expectedOutput,
      actualOutput: '[Çıktı sınırı (64 KB) aşıldı]',
      exitCode: execRes.exitCode,
      reason: 'Çıktı boyutu 64 KB sınırını aştı (olası sonsuz printf döngüsü).',
    };
  }
  const comparison = compareProgramOutput(execRes.stdout, tc);
  return {
    testCaseId: tc.id,
    name: tc.name,
    category: tc.category,
    passed: comparison.passed,
    timedOut: false,
    inputPreview: tc.input.trim(),
    expectedOutputPreview: tc.expectedOutput,
    actualOutput: normalizeText(execRes.stdout),
    exitCode: execRes.exitCode,
    reason: comparison.reason,
  };
}

interface RemoteCompileAttempt {
  available: boolean;
  error?: string;
  compileSuccess: boolean;
  compileStderr: string;
  exec: RawExecutionResult;
}

async function runSingleRemoteGcc(
  sourceCode: string,
  stdinText: string,
  timeoutMs: number,
): Promise<RemoteCompileAttempt> {
  const fetchTimeout = Math.max(12000, timeoutMs + 9000);
  const ctrl1 = new AbortController();
  const t1 = setTimeout(() => ctrl1.abort(), fetchTimeout);

  try {
    const res = await fetch('https://godbolt.org/api/compiler/cg141/compile', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        source: sourceCode,
        options: {
          userArguments: '-std=gnu11 -O0 -Wall -Wextra -Wno-implicit-int -lm',
          executeParameters: { args: [], stdin: stdinText },
          compilerOptions: { executorRequest: true },
          filters: { execute: true },
        },
      }),
      signal: ctrl1.signal,
    });

    if (res.ok) {
      const data = (await res.json()) as {
        code?: number;
        stdout?: Array<{ text?: string }>;
        stderr?: Array<{ text?: string }>;
        buildResult?: { code?: number; stderr?: Array<{ text?: string }> };
        execResult?: {
          code?: number;
          stdout?: Array<{ text?: string }>;
          stderr?: Array<{ text?: string }>;
          buildResult?: { code?: number; stderr?: Array<{ text?: string }> };
        };
      };
      const buildRes = data.buildResult ?? data.execResult?.buildResult;
      const buildCode = buildRes?.code ?? 0;
      const compileStderr = stripAnsiCodes(
        (buildRes?.stderr ?? []).map((line) => line.text ?? '').join('\n'),
      );
      const stdout = (data.stdout ?? data.execResult?.stdout ?? [])
        .map((line) => line.text ?? '')
        .join('\n');
      const stderr = stripAnsiCodes(
        (data.stderr ?? data.execResult?.stderr ?? []).map((line) => line.text ?? '').join('\n'),
      );
      const exitCode = data.code ?? data.execResult?.code ?? 0;
      const timedOut = /killed|timed out|exceeded/i.test(stderr) || exitCode === 124 || exitCode === 137;
      return {
        available: true,
        compileSuccess: buildCode === 0,
        compileStderr,
        exec: {
          stdout,
          stderr,
          exitCode,
          timedOut,
          outputLimitExceeded: stdout.length > MAX_OUTPUT_BYTES,
        },
      };
    }
  } catch {
    // Fall back to Wandbox
  } finally {
    clearTimeout(t1);
  }

  const ctrl2 = new AbortController();
  const t2 = setTimeout(() => ctrl2.abort(), 16000);
  try {
    const res2 = await fetch('https://wandbox.org/api/compile.json', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        compiler: 'gcc-head-c',
        code: sourceCode,
        stdin: stdinText,
        'compiler-option-raw': '-std=gnu11\n-Wall\n-Wextra\n-Wno-implicit-int\n-lm',
      }),
      signal: ctrl2.signal,
    });

    if (res2.ok) {
      const w = (await res2.json()) as {
        status?: string;
        signal?: string;
        compiler_error?: string;
        compiler_message?: string;
        program_output?: string;
        program_error?: string;
      };
      const compileStderr = stripAnsiCodes((w.compiler_error || w.compiler_message || '').trim());
      const compileSuccess = !w.compiler_error || w.compiler_error.trim().length === 0;
      const stdout = w.program_output ?? '';
      const stderr = stripAnsiCodes(w.program_error ?? '');
      const exitCode = Number(w.status ?? 0);
      const timedOut = Boolean(w.signal && /KILL|TERM|XCPU/i.test(w.signal));
      return {
        available: true,
        compileSuccess,
        compileStderr,
        exec: {
          stdout,
          stderr,
          exitCode: Number.isFinite(exitCode) ? exitCode : 1,
          timedOut,
          outputLimitExceeded: stdout.length > MAX_OUTPUT_BYTES,
        },
      };
    }
    return {
      available: false,
      error: `Bulut C derleyicisi yanıt vermedi (HTTP ${res2.status}).`,
      compileSuccess: false,
      compileStderr: '',
      exec: { stdout: '', stderr: '', exitCode: null, timedOut: false, outputLimitExceeded: false },
    };
  } catch (err) {
    return {
      available: false,
      error: err instanceof Error ? err.message : 'Bulut C derleyicisine ulaşılamadı.',
      compileSuccess: false,
      compileStderr: '',
      exec: { stdout: '', stderr: '', exitCode: null, timedOut: false, outputLimitExceeded: false },
    };
  } finally {
    clearTimeout(t2);
  }
}

async function compileAndRunRemoteGcc(
  sourceCode: string,
  testCases: TestCase[],
  timeoutMs: number,
  customInput?: string,
): Promise<SandboxCompileAndTestResult> {
  if (testCases.length === 0) {
    const single = await runSingleRemoteGcc(sourceCode, customInput ?? '', timeoutMs);
    if (!single.available) {
      return {
        compilerAvailable: false,
        compilerError: single.error || 'Bulut C derleyicisine şu anda ulaşılamadı.',
        compileSuccess: false,
        diagnostics: [],
        testResults: [],
      };
    }
    if (!single.compileSuccess) {
      return {
        compilerAvailable: true,
        compileSuccess: false,
        diagnostics: parseGccDiagnostics(single.compileStderr),
        testResults: [],
      };
    }
    return {
      compilerAvailable: true,
      compileSuccess: true,
      diagnostics: parseGccDiagnostics(single.compileStderr).filter((d) => d.severity === 'warning'),
      testResults: [],
      customRunOutput:
        typeof customInput === 'string'
          ? {
              stdout: normalizeText(single.exec.stdout),
              stderr: single.exec.stderr.trim(),
              timedOut: single.exec.timedOut,
              exitCode: single.exec.exitCode,
            }
          : undefined,
    };
  }

  // Compile and run the first test case to catch syntax errors before parallel fan-out
  const firstRun = await runSingleRemoteGcc(sourceCode, testCases[0].input, timeoutMs);
  if (!firstRun.available) {
    return {
      compilerAvailable: false,
      compilerError: firstRun.error || 'Bulut C derleyicisine şu anda ulaşılamadı.',
      compileSuccess: false,
      diagnostics: [],
      testResults: [],
    };
  }
  if (!firstRun.compileSuccess) {
    return {
      compilerAvailable: true,
      compileSuccess: false,
      diagnostics: parseGccDiagnostics(firstRun.compileStderr),
      testResults: [],
    };
  }

  const warnings = parseGccDiagnostics(firstRun.compileStderr).filter((d) => d.severity === 'warning');
  const [remainingRuns, customAttempt] = await Promise.all([
    Promise.all(testCases.slice(1).map((tc) => runSingleRemoteGcc(sourceCode, tc.input, timeoutMs))),
    typeof customInput === 'string'
      ? runSingleRemoteGcc(sourceCode, customInput, timeoutMs)
      : Promise.resolve(null),
  ]);

  if (remainingRuns.some((r) => !r.available)) {
    return {
      compilerAvailable: false,
      compilerError: 'Bulut C derleyicisi test senaryoları çalıştırılırken bağlantı kesildi.',
      compileSuccess: false,
      diagnostics: [],
      testResults: [],
    };
  }

  const allExecs = [firstRun.exec, ...remainingRuns.map((r) => r.exec)];
  const testResults = testCases.map((tc, idx) => buildTestCaseResult(tc, allExecs[idx], timeoutMs));

  const customRunOutput = customAttempt
    ? {
        stdout: normalizeText(customAttempt.exec.stdout),
        stderr: customAttempt.exec.stderr.trim(),
        timedOut: customAttempt.exec.timedOut,
        exitCode: customAttempt.exec.exitCode,
      }
    : undefined;

  return {
    compilerAvailable: true,
    compileSuccess: true,
    diagnostics: warnings,
    testResults,
    customRunOutput,
  };
}

export async function compileAndRunTestCases(
  sourceCode: string,
  testCases: TestCase[],
  options?: {
    gccPathOverride?: string;
    timeoutMsOverride?: number;
    customInput?: string;
  },
): Promise<SandboxCompileAndTestResult> {
  const cfg = loadConfig();
  const timeoutMs = options?.timeoutMsOverride || cfg.sandboxTimeoutMs;
  const localGcc = resolveLocalGccBinary(options?.gccPathOverride);

  if (!localGcc && options?.gccPathOverride) {
    return {
      compilerAvailable: false,
      compilerError: `Güvenli C derleyicisi bulunamadı (${options.gccPathOverride}).`,
      compileSuccess: false,
      diagnostics: [],
      testResults: [],
    };
  }

  const securityViolation = validateSafeCSource(sourceCode);
  if (securityViolation) {
    return {
      compilerAvailable: true,
      compileSuccess: false,
      diagnostics: [
        {
          line: 1,
          column: 1,
          severity: 'error',
          rawMessage: 'Security policy violation',
          turkishExplanation: securityViolation,
        },
      ],
      testResults: [],
    };
  }

  if (!localGcc) {
    return compileAndRunRemoteGcc(sourceCode, testCases, timeoutMs, options?.customInput);
  }

  const sem = getSemaphore(cfg.sandboxMaxConcurrent);
  await sem.acquire();
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'algolab-c-'));

  try {
    const srcPath = path.join(tempDir, 'solution.c');
    const exePath = path.join(tempDir, process.platform === 'win32' ? 'solution.exe' : 'solution');
    fs.writeFileSync(srcPath, sourceCode, 'utf8');

    const gccEnv = {
      ...process.env,
      PATH: `${path.dirname(localGcc)}${path.delimiter}${process.env.PATH || ''}`,
    };

    try {
      const { stderr } = await execFileAsync(
        localGcc,
        ['-std=gnu11', '-O0', '-Wall', '-Wextra', '-Wno-implicit-int', srcPath, '-o', exePath, '-lm'],
        {
          cwd: tempDir,
          env: gccEnv,
          timeout: COMPILE_TIMEOUT_MS,
          windowsHide: true,
        },
      );
      const warnings = parseGccDiagnostics(stderr).filter((d) => d.severity === 'warning');

      const binDir = path.dirname(localGcc);
      const testResults: TestCaseResult[] = [];

      for (const tc of testCases) {
        const execRes = await runExecutableWithInput(exePath, tempDir, tc.input, timeoutMs, binDir);
        testResults.push(buildTestCaseResult(tc, execRes, timeoutMs));
      }

      let customRunOutput: SandboxCompileAndTestResult['customRunOutput'];
      if (typeof options?.customInput === 'string') {
        const customRes = await runExecutableWithInput(
          exePath,
          tempDir,
          options.customInput,
          timeoutMs,
          binDir,
        );
        customRunOutput = {
          stdout: normalizeText(customRes.stdout),
          stderr: customRes.stderr.trim(),
          timedOut: customRes.timedOut,
          exitCode: customRes.exitCode,
        };
      }

      return {
        compilerAvailable: true,
        compileSuccess: true,
        diagnostics: warnings,
        testResults,
        customRunOutput,
      };
    } catch (compileErr) {
      const errObj = compileErr as { stderr?: string; message?: string };
      const stderr = errObj.stderr || errObj.message || 'Derleme hatası';
      const diagnostics = parseGccDiagnostics(stderr);
      return {
        compilerAvailable: true,
        compileSuccess: false,
        diagnostics,
        testResults: [],
      };
    }
  } finally {
    sem.release();
    try {
      fs.rmSync(tempDir, { recursive: true, force: true });
    } catch {
      // ignore temp cleanup errors
    }
  }
}

export async function runSingleCProgram(
  sourceCode: string,
  stdinText = '',
  gccPathOverride?: string,
): Promise<{
  compilerAvailable: boolean;
  compileSuccess: boolean;
  stdout: string;
  stderr: string;
  diagnostics: CompileErrorDiagnostic[];
  timedOut: boolean;
}> {
  const cfg = loadConfig();
  const localGcc = resolveLocalGccBinary(gccPathOverride);
  if (!localGcc) {
    if (gccPathOverride) {
      return {
        compilerAvailable: false,
        compileSuccess: false,
        stdout: '',
        stderr: `Derleyici bulunamadı: ${gccPathOverride}`,
        diagnostics: [],
        timedOut: false,
      };
    }
    const remote = await runSingleRemoteGcc(sourceCode, stdinText, cfg.sandboxTimeoutMs);
    return {
      compilerAvailable: remote.available,
      compileSuccess: remote.compileSuccess,
      stdout: remote.exec.stdout,
      stderr: remote.compileSuccess ? remote.exec.stderr : remote.compileStderr,
      diagnostics: remote.compileSuccess ? [] : parseGccDiagnostics(remote.compileStderr),
      timedOut: remote.exec.timedOut,
    };
  }
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'algolab-verify-'));
  try {
    const srcPath = path.join(tempDir, 'prog.c');
    const exePath = path.join(tempDir, process.platform === 'win32' ? 'prog.exe' : 'prog');
    fs.writeFileSync(srcPath, sourceCode, 'utf8');
    const gccEnv = {
      ...process.env,
      PATH: `${path.dirname(localGcc)}${path.delimiter}${process.env.PATH || ''}`,
    };
    await execFileAsync(
      localGcc,
      ['-std=c11', '-Wall', '-Wextra', '-Werror=sequence-point', srcPath, '-o', exePath, '-lm'],
      { cwd: tempDir, env: gccEnv, timeout: COMPILE_TIMEOUT_MS, windowsHide: true },
    );
    const res = await runExecutableWithInput(exePath, tempDir, stdinText, cfg.sandboxTimeoutMs, path.dirname(localGcc));
    return {
      compilerAvailable: true,
      compileSuccess: true,
      stdout: res.stdout,
      stderr: res.stderr,
      diagnostics: [],
      timedOut: res.timedOut,
    };
  } catch (err) {
    const e = err as { stderr?: string; message?: string };
    return {
      compilerAvailable: true,
      compileSuccess: false,
      stdout: '',
      stderr: e.stderr || e.message || '',
      diagnostics: parseGccDiagnostics(e.stderr || e.message || ''),
      timedOut: false,
    };
  } finally {
    try {
      fs.rmSync(tempDir, { recursive: true, force: true });
    } catch {
      // ignore
    }
  }
}
