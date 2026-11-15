import os from 'node:os';
import path from 'node:path';
import dotenv from 'dotenv';

dotenv.config({ quiet: true });

export interface AppConfig {
  port: number;
  evrenBaseUrl: string;
  evrenApiKey: string;
  evrenModel: string;
  evrenFallbackModel: string;
  gccPath: string;
  sandboxTimeoutMs: number;
  sandboxMaxConcurrent: number;
  sqliteDbPath: string;
}

export function loadConfig(): AppConfig {
  const rootDir = process.cwd();
  const rawGcc = process.env.GCC_PATH || '.tools/w64devkit/bin/gcc.exe';
  const gccPath = path.isAbsolute(rawGcc) ? rawGcc : path.resolve(rootDir, rawGcc);
  const defaultDbPath = process.env.VERCEL
    ? path.join(os.tmpdir(), 'algoritma-lab.sqlite')
    : './data/algoritma-lab.sqlite';
  const rawDb = process.env.SQLITE_DB_PATH || defaultDbPath;
  const sqliteDbPath = path.isAbsolute(rawDb) ? rawDb : path.resolve(rootDir, rawDb);

  return {
    port: Number(process.env.PORT || 3001),
    evrenBaseUrl: (process.env.EVREN_BASE_URL || 'https://evren-llmapi.ssyz.org.tr').replace(/\/+$/, ''),
    evrenApiKey: (process.env.EVREN_API_KEY || '').trim(),
    evrenModel: process.env.EVREN_MODEL || 'glm-5.3',
    evrenFallbackModel: process.env.EVREN_FALLBACK_MODEL || 'deepseek-v4.1-flash',
    gccPath,
    sandboxTimeoutMs: Math.max(500, Number(process.env.SANDBOX_TIMEOUT_MS || 2500)),
    sandboxMaxConcurrent: Math.max(1, Number(process.env.SANDBOX_MAX_CONCURRENT || 4)),
    sqliteDbPath,
  };
}
