import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import type { Server } from 'node:http';
import { createApp } from '../../src/server/app.js';
import { getDatabase } from '../../src/server/db/database.js';
import { getQuestionById } from '../../src/data/exams/index.js';

describe('Backend REST API Entegrasyon Testleri', () => {
  let server: Server;
  let baseUrl = '';
  let tempDbPath = '';

  beforeAll(async () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'algolab-test-db-'));
    tempDbPath = path.join(dir, 'test.sqlite');
    const db = getDatabase(tempDbPath);
    const app = createApp({ db });
    await new Promise<void>((resolve) => {
      server = app.listen(0, '127.0.0.1', () => {
        const addr = server.address();
        if (addr && typeof addr === 'object') {
          baseUrl = `http://127.0.0.1:${addr.port}`;
        }
        resolve();
      });
    });
  });

  afterAll(async () => {
    await new Promise<void>((resolve) => server.close(() => resolve()));
    try {
      fs.rmSync(path.dirname(tempDbPath), { recursive: true, force: true });
    } catch {
      // ignore cleanup
    }
  });

  it('sağlık kontrolü API anahtarı sızdırmadan derleyici ve EVREN bilgisini döner', async () => {
    const res = await fetch(`${baseUrl}/api/health`);
    expect(res.status).toBe(200);
    const body = await res.text();
    expect(body).not.toContain('EVREN_API_KEY');
    const json = JSON.parse(body) as { compilerAvailable: boolean };
    expect(json.compilerAvailable).toBe(true);
  });

  it('aktif sınav modunda doğru cevapları gizler, cevapları kaydeder ve teslim sonrası sonuçları açar', async () => {
    // Start attempt
    const createRes = await fetch(`${baseUrl}/api/attempts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ examId: 'exam-1', mode: 'exam', durationMinutes: 60 }),
    });
    expect(createRes.status).toBe(201);
    const { attempt } = (await createRes.json()) as { attempt: { id: string } };

    // Fetch active exam -> answers & solutions must be stripped
    const getRes = await fetch(`${baseUrl}/api/attempts/${attempt.id}`);
    expect(getRes.status).toBe(200);
    const activeData = (await getRes.json()) as {
      exam: { questions: Array<{ id: string; correctOptionId?: string; referenceSolution?: string }> };
    };
    expect(activeData.exam.questions[0].correctOptionId).toBeUndefined();
    expect(activeData.exam.questions[0].referenceSolution).toBeUndefined();

    // Save MCQ answer
    const saveRes = await fetch(`${baseUrl}/api/attempts/${attempt.id}/answers`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        questionId: 'exam-1-q1a-1',
        answer: { selectedOptionId: 'a' },
        remainingSeconds: 3500,
      }),
    });
    expect(saveRes.status).toBe(200);

    // Reload attempt -> answer preserved
    const reloadRes = await fetch(`${baseUrl}/api/attempts/${attempt.id}`);
    const reloaded = (await reloadRes.json()) as {
      answers: Record<string, { selectedOptionId?: string }>;
    };
    expect(reloaded.answers['exam-1-q1a-1'].selectedOptionId).toBe('a');

    // Submit exam -> solutions revealed and score computed
    const submitRes = await fetch(`${baseUrl}/api/attempts/${attempt.id}/submit`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    });
    expect(submitRes.status).toBe(200);
    const completed = (await submitRes.json()) as {
      attempt: { status: string; totalScore: number };
      exam: { questions: Array<{ referenceSolution?: string }> };
    };
    expect(completed.attempt.status).toBe('completed');
    expect(completed.attempt.totalScore).toBe(2);
    expect(completed.exam.questions[0].referenceSolution).toBeDefined();
  });

  it('boş sınav teslim edildiğinde 0 puan ile hatasız tamamlanır', async () => {
    const createRes = await fetch(`${baseUrl}/api/attempts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ examId: 'exam-2', mode: 'exam' }),
    });
    const { attempt } = (await createRes.json()) as { attempt: { id: string } };

    const submitRes = await fetch(`${baseUrl}/api/attempts/${attempt.id}/submit`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    });
    expect(submitRes.status).toBe(200);
    const completed = (await submitRes.json()) as { attempt: { totalScore: number } };
    expect(completed.attempt.totalScore).toBe(0);
  });

  it('kod çalıştırma uç noktası gerçek GCC üzerinden test sonuçları ve rubrik puanını döner', async () => {
    const q = getQuestionById('exam-1-q3')!;
    const res = await fetch(`${baseUrl}/api/code/run`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ questionId: q.id, code: q.referenceSolution }),
    });
    expect(res.status).toBe(200);
    const data = (await res.json()) as {
      evaluation: { compile: { success: boolean }; tests: { passRate: number }; rubric: { earned: number } };
    };
    expect(data.evaluation.compile.success).toBe(true);
    expect(data.evaluation.tests.passRate).toBe(100);
    expect(data.evaluation.rubric.earned).toBe(20);
  });

  it(
    'asistan uç noktası sınav modunda tam çözüm sızdırmadan yönlendirici Türkçe yanıt döner',
    async () => {
      const q = getQuestionById('exam-1-q3')!;
      const res = await fetch(`${baseUrl}/api/assistant/ask`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          questionId: q.id,
          mode: 'exam',
          userQuestion: 'Bu soruda sicil ve pin doğrulaması için hangi döngüyü kullanmalıyım?',
        }),
      });
      expect(res.status).toBe(200);
      const data = (await res.json()) as {
        reply: string;
        provider: string;
        suggestedFollowUps: string[];
      };
      expect(data.reply.trim().length).toBeGreaterThan(15);
      expect(['evren', 'local-deterministic-fallback']).toContain(data.provider);
      expect(data.suggestedFollowUps.length).toBeGreaterThan(0);
      expect(data.reply).not.toContain(q.referenceSolution.trim());
    },
    40000,
  );
});
