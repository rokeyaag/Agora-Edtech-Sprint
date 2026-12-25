import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import type { AddressInfo } from 'node:net';
import test from 'node:test';
import agoraToken from 'agora-token';
import { buildServer } from '../src/app.js';
import { classroomStore } from '../src/store/memoryStore.js';

const require = createRequire(import.meta.url);
const { AccessToken2 } = require('agora-token/src/AccessToken2.js') as {
  AccessToken2: new () => { from_string(token: string): boolean; expire: number };
};
const { RtcTokenBuilder, RtcRole } = agoraToken;

test('Agora AccessToken2 uses relative TTL seconds instead of Unix timestamp', () => {
  const dummyAppId = '0123456789abcdef0123456789abcdef';
  const dummyCert = 'fedcba9876543210fedcba9876543210';
  const token = RtcTokenBuilder.buildTokenWithUid(
    dummyAppId,
    dummyCert,
    'classarena-test',
    12345,
    RtcRole.PUBLISHER,
    3600,
    3600
  );
  assert.ok(token.startsWith('007'));
  const parsed = new AccessToken2();
  assert.equal(parsed.from_string(token), true);
  assert.equal(parsed.expire, 3600);
});

test('ClassArena API end-to-end flow: health, auth, plan limits, upgrade, token & quiz XP', async (t) => {
  const { httpServer, io } = buildServer();
  await new Promise<void>((resolve) => httpServer.listen(0, resolve));
  const port = (httpServer.address() as AddressInfo).port;
  const baseUrl = `http://localhost:${port}`;

  t.after(async () => {
    await new Promise<void>((resolve) => io.close(() => resolve()));
    if (httpServer.listening) {
      await new Promise<void>((resolve) => httpServer.close(() => resolve()));
    }
  });

  // 1. Health check
  const healthRes = await fetch(`${baseUrl}/health`);
  assert.equal(healthRes.status, 200);
  const healthBody = (await healthRes.json()) as { status: string; service: string };
  assert.equal(healthBody.status, 'ok');
  assert.equal(healthBody.service, 'classarena-api');

  // 2. Demo login as teacher (starts on free plan: max 20 seats)
  const loginRes = await fetch(`${baseUrl}/api/auth/demo-login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: 'Test Teacher', role: 'teacher' }),
  });
  assert.equal(loginRes.status, 200);
  const { user: teacher } = (await loginRes.json()) as {
    user: { id: string; planTier: string };
  };
  assert.equal(teacher.planTier, 'free');

  // 3. Enforce free plan seat limit (rejects 50 seats)
  const limitRes = await fetch(`${baseUrl}/api/rooms`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      title: 'Large Cohort Session',
      subject: 'Engineering',
      hostId: teacher.id,
      maxSeats: 50,
    }),
  });
  assert.equal(limitRes.status, 403);

  // 4. Upgrade to Pro plan via checkout
  const upgradeRes = await fetch(`${baseUrl}/api/billing/checkout`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ userId: teacher.id, planTier: 'pro' }),
  });
  assert.equal(upgradeRes.status, 200);
  const upgradeBody = (await upgradeRes.json()) as {
    user: { planTier: string };
    transaction: { amountUsd: number; status: string };
  };
  assert.equal(upgradeBody.user.planTier, 'pro');
  assert.equal(upgradeBody.transaction.amountUsd, 19);
  assert.equal(upgradeBody.transaction.status, 'paid');

  // 5. Creating 50-seat room now succeeds
  const roomRes = await fetch(`${baseUrl}/api/rooms`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      title: 'Large Cohort Session',
      subject: 'Engineering',
      hostId: teacher.id,
      maxSeats: 50,
    }),
  });
  assert.equal(roomRes.status, 201);
  const { room } = (await roomRes.json()) as { room: { id: string; agoraChannel: string } };

  // 6. Token endpoint returns clean payload
  const tokenRes = await fetch(`${baseUrl}/api/rooms/${room.id}/token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ userId: teacher.id }),
  });
  assert.equal(tokenRes.status, 200);
  const { agora } = (await tokenRes.json()) as { agora: { channel: string; uid: number } };
  assert.equal(agora.channel, room.agoraChannel);
  assert.ok(agora.uid > 0);

  // 7. Quiz launch and XP scoring
  const quiz = classroomStore.launchQuiz({
    roomId: room.id,
    prompt: 'Which protocol powers real-time low-latency browser video?',
    options: ['FTP', 'WebRTC', 'SMTP', 'SSH'],
    correctIndex: 1,
    durationSec: 30,
  });
  assert.ok(quiz);

  const student = classroomStore.upsertDemoUser('Test Learner', 'student');
  const submission = classroomStore.submitQuizAnswer({
    roomId: room.id,
    quizId: quiz.id,
    userId: student.id,
    userName: student.name,
    role: 'student',
    selectedIndex: 1,
  });
  assert.equal(submission.accepted, true);
  if (submission.accepted) {
    assert.equal(submission.isCorrect, true);
    assert.ok(submission.xpEarned >= 100);
    assert.equal(submission.leaderboard[0]?.userId, student.id);
  }
});
