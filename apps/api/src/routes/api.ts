import { Router } from 'express';
import { z } from 'zod';
import { PLANS } from '@classarena/shared';
import { isAgoraConfigured } from '../config/env.js';
import { generateAgoraRtcToken } from '../integrations/agora.js';
import { classroomStore } from '../store/memoryStore.js';

const demoLoginSchema = z.object({
  name: z.string().trim().min(2).max(50),
  role: z.enum(['teacher', 'student']),
});

const createRoomSchema = z.object({
  title: z.string().trim().min(3).max(100),
  subject: z.string().trim().min(2).max(60),
  hostId: z.string().min(1),
  maxSeats: z.coerce.number().int().min(2).max(500).default(20),
});

const tokenRequestSchema = z.object({
  userId: z.string().min(1),
});

const checkoutSchema = z.object({
  userId: z.string().min(1),
  planTier: z.enum(['free', 'pro', 'academy']),
});

function hashStringToUint32(input: string): number {
  let hash = 0;
  for (let i = 0; i < input.length; i += 1) {
    hash = (hash * 31 + input.charCodeAt(i)) >>> 0;
  }
  return (hash % 2_000_000_000) + 1;
}

export function createApiRouter(): Router {
  const router = Router();

  router.get('/health', (_req, res) => {
    res.json({
      status: 'ok',
      service: 'classarena-api',
      agoraConfigured: isAgoraConfigured(),
      timestamp: new Date().toISOString(),
    });
  });

  router.post('/api/auth/demo-login', (req, res) => {
    const parsed = demoLoginSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid login payload', details: parsed.error.flatten() });
      return;
    }
    const user = classroomStore.upsertDemoUser(parsed.data.name, parsed.data.role);
    res.json({ user });
  });

  router.get('/api/users/:id', (req, res) => {
    const user = classroomStore.getUser(req.params.id);
    if (!user) {
      res.status(404).json({ error: 'User not found' });
      return;
    }
    res.json({ user });
  });

  router.get('/api/rooms', (_req, res) => {
    res.json({ rooms: classroomStore.listRooms() });
  });

  router.post('/api/rooms', (req, res) => {
    const parsed = createRoomSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid room payload', details: parsed.error.flatten() });
      return;
    }
    const result = classroomStore.createRoom(parsed.data);
    if (!result.ok) {
      const status = result.code === 'USER_NOT_FOUND' ? 404 : 403;
      res.status(status).json({ error: result.message, code: result.code });
      return;
    }
    res.status(201).json({ room: result.room });
  });

  router.get('/api/rooms/:id', (req, res) => {
    const room = classroomStore.getRoomSummary(req.params.id);
    if (!room) {
      res.status(404).json({ error: 'Classroom not found' });
      return;
    }
    const snapshot = classroomStore.getRoomSnapshot(req.params.id);
    res.json({ room, snapshot });
  });

  router.post('/api/rooms/:id/token', (req, res) => {
    const parsed = tokenRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'userId is required' });
      return;
    }
    const room = classroomStore.getRoomSummary(req.params.id);
    if (!room) {
      res.status(404).json({ error: 'Classroom not found' });
      return;
    }
    if (room.activeParticipants >= room.maxSeats) {
      res.status(403).json({ error: 'Classroom has reached its seat limit.' });
      return;
    }

    const uid = hashStringToUint32(parsed.data.userId);
    const agora = generateAgoraRtcToken(room.agoraChannel, uid);
    res.json({ agora });
  });

  router.get('/api/plans', (_req, res) => {
    res.json({ plans: Object.values(PLANS) });
  });

  router.post('/api/billing/checkout', (req, res) => {
    const parsed = checkoutSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid checkout payload' });
      return;
    }
    const upgraded = classroomStore.upgradePlan(parsed.data.userId, parsed.data.planTier);
    if (!upgraded) {
      res.status(404).json({ error: 'User not found' });
      return;
    }
    res.json(upgraded);
  });

  router.get('/api/billing/transactions', (_req, res) => {
    res.json({ transactions: classroomStore.listTransactions() });
  });

  return router;
}
