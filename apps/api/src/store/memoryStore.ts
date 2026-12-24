import { randomUUID } from 'node:crypto';
import {
  PLANS,
  type ChatMessage,
  type LeaderboardEntry,
  type PlanTier,
  type PublicQuizQuestion,
  type QuizQuestion,
  type RoomSummary,
  type TransactionRecord,
  type UserProfile,
  type UserRole,
} from '@classarena/shared';

interface RoomState {
  summary: RoomSummary;
  activeQuiz: QuizQuestion | null;
  answeredUsersByQuiz: Map<string, Set<string>>;
  leaderboard: Map<string, LeaderboardEntry>;
  messages: ChatMessage[];
  activeSockets: Map<string, { userId: string; name: string; role: UserRole }>;
}

/**
 * In-memory classroom store seeded with realistic EdTech demo sessions so the
 * application runs out of the box without external database setup.
 */
export class ClassroomStore {
  private users = new Map<string, UserProfile>();
  private rooms = new Map<string, RoomState>();
  private transactions: TransactionRecord[] = [];

  constructor() {
    this.seedDemoData();
  }

  private seedDemoData(): void {
    const teacher: UserProfile = {
      id: 'teacher-demo',
      name: 'Prof. Ariya Rahman',
      role: 'teacher',
      planTier: 'pro',
      xp: 0,
    };
    this.users.set(teacher.id, teacher);

    const demoRooms: Array<{ id: string; title: string; subject: string; channel: string; maxSeats: number }> = [
      {
        id: 'room-cs101',
        title: 'Live System Design & WebRTC Sprint',
        subject: 'Computer Science',
        channel: 'classarena-cs101',
        maxSeats: 100,
      },
      {
        id: 'room-ielts',
        title: 'Interactive Spoken English & Live Quiz Arena',
        subject: 'Language & Communication',
        channel: 'classarena-ielts',
        maxSeats: 20,
      },
    ];

    for (const item of demoRooms) {
      const leaderboard = new Map<string, LeaderboardEntry>();
      leaderboard.set('seed-s1', {
        userId: 'seed-s1',
        name: 'Tanvir Ahmed',
        role: 'student',
        xp: 240,
        correctAnswers: 2,
      });
      leaderboard.set('seed-s2', {
        userId: 'seed-s2',
        name: 'Nusrat Jahan',
        role: 'student',
        xp: 135,
        correctAnswers: 1,
      });

      this.rooms.set(item.id, {
        summary: {
          id: item.id,
          title: item.title,
          subject: item.subject,
          hostId: teacher.id,
          hostName: teacher.name,
          agoraChannel: item.channel,
          maxSeats: item.maxSeats,
          activeParticipants: 0,
          status: 'live',
          createdAt: new Date().toISOString(),
        },
        activeQuiz: null,
        answeredUsersByQuiz: new Map(),
        leaderboard,
        messages: [
          {
            id: randomUUID(),
            roomId: item.id,
            userId: teacher.id,
            userName: teacher.name,
            role: 'teacher',
            text: 'Welcome to ClassArena! Ready for today’s interactive session and live quiz?',
            createdAt: new Date().toISOString(),
          },
        ],
        activeSockets: new Map(),
      });
    }
  }

  upsertDemoUser(name: string, role: UserRole): UserProfile {
    const cleanName = name.trim();
    for (const existing of this.users.values()) {
      if (existing.name.toLowerCase() === cleanName.toLowerCase() && existing.role === role) {
        return existing;
      }
    }
    const user: UserProfile = {
      id: randomUUID(),
      name: cleanName,
      role,
      planTier: 'free',
      xp: 0,
    };
    this.users.set(user.id, user);
    return user;
  }

  getUser(userId: string): UserProfile | undefined {
    return this.users.get(userId);
  }

  listRooms(): RoomSummary[] {
    return Array.from(this.rooms.values()).map((r) => ({
      ...r.summary,
      activeParticipants: r.activeSockets.size,
    }));
  }

  getRoomSummary(roomId: string): RoomSummary | undefined {
    const room = this.rooms.get(roomId);
    if (!room) return undefined;
    return {
      ...room.summary,
      activeParticipants: room.activeSockets.size,
    };
  }

  createRoom(input: {
    title: string;
    subject: string;
    hostId: string;
    maxSeats: number;
  }): { ok: true; room: RoomSummary } | { ok: false; code: 'USER_NOT_FOUND' | 'PLAN_LIMIT_EXCEEDED'; message: string } {
    const host = this.users.get(input.hostId);
    if (!host) {
      return { ok: false, code: 'USER_NOT_FOUND', message: 'Host user not found' };
    }

    const plan = PLANS[host.planTier];
    if (input.maxSeats > plan.maxSeatsPerRoom) {
      return {
        ok: false,
        code: 'PLAN_LIMIT_EXCEEDED',
        message: `Your ${plan.name} plan allows up to ${plan.maxSeatsPerRoom} seats per room. Upgrade to unlock ${input.maxSeats} seats.`,
      };
    }

    const id = `room-${randomUUID().slice(0, 8)}`;
    const summary: RoomSummary = {
      id,
      title: input.title.trim(),
      subject: input.subject.trim(),
      hostId: host.id,
      hostName: host.name,
      agoraChannel: `classarena-${id}`,
      maxSeats: input.maxSeats,
      activeParticipants: 0,
      status: 'live',
      createdAt: new Date().toISOString(),
    };

    this.rooms.set(id, {
      summary,
      activeQuiz: null,
      answeredUsersByQuiz: new Map(),
      leaderboard: new Map(),
      messages: [],
      activeSockets: new Map(),
    });

    return { ok: true, room: summary };
  }

  joinSocket(roomId: string, socketId: string, participant: { userId: string; name: string; role: UserRole }) {
    const room = this.rooms.get(roomId);
    if (!room) return undefined;
    room.activeSockets.set(socketId, participant);
    if (participant.role === 'student' && !room.leaderboard.has(participant.userId)) {
      room.leaderboard.set(participant.userId, {
        userId: participant.userId,
        name: participant.name,
        role: participant.role,
        xp: 0,
        correctAnswers: 0,
      });
    }
    return this.getRoomSnapshot(roomId);
  }

  leaveSocket(socketId: string): string[] {
    const affectedRoomIds: string[] = [];
    for (const [roomId, room] of this.rooms.entries()) {
      if (room.activeSockets.delete(socketId)) {
        affectedRoomIds.push(roomId);
      }
    }
    return affectedRoomIds;
  }

  getParticipants(roomId: string): Array<{ userId: string; name: string; role: UserRole }> {
    const room = this.rooms.get(roomId);
    if (!room) return [];
    return Array.from(room.activeSockets.values());
  }

  getRoomSnapshot(roomId: string): {
    participants: Array<{ userId: string; name: string; role: UserRole }>;
    activeQuiz: PublicQuizQuestion | null;
    leaderboard: LeaderboardEntry[];
    messages: ChatMessage[];
  } | undefined {
    const room = this.rooms.get(roomId);
    if (!room) return undefined;
    return {
      participants: this.getParticipants(roomId),
      activeQuiz: room.activeQuiz ? this.toPublicQuiz(room.activeQuiz) : null,
      leaderboard: this.getLeaderboard(roomId),
      messages: room.messages.slice(-50),
    };
  }

  launchQuiz(input: {
    roomId: string;
    prompt: string;
    options: string[];
    correctIndex: number;
    durationSec: number;
    xpReward?: number;
  }): PublicQuizQuestion | undefined {
    const room = this.rooms.get(input.roomId);
    if (!room) return undefined;

    const quiz: QuizQuestion = {
      id: randomUUID(),
      roomId: input.roomId,
      prompt: input.prompt.trim(),
      options: input.options.map((o) => o.trim()),
      correctIndex: input.correctIndex,
      durationSec: input.durationSec,
      xpReward: input.xpReward ?? 100,
      startedAt: Date.now(),
      isActive: true,
    };

    room.activeQuiz = quiz;
    room.answeredUsersByQuiz.set(quiz.id, new Set());
    return this.toPublicQuiz(quiz);
  }

  submitQuizAnswer(input: {
    roomId: string;
    quizId: string;
    userId: string;
    userName: string;
    role: UserRole;
    selectedIndex: number;
  }):
    | {
        accepted: true;
        isCorrect: boolean;
        xpEarned: number;
        correctIndex: number;
        leaderboard: LeaderboardEntry[];
      }
    | { accepted: false; reason: string } {
    const room = this.rooms.get(input.roomId);
    if (!room || !room.activeQuiz || room.activeQuiz.id !== input.quizId || !room.activeQuiz.isActive) {
      return { accepted: false, reason: 'Quiz is no longer active.' };
    }

    const quiz = room.activeQuiz;
    const elapsedSec = (Date.now() - quiz.startedAt) / 1000;
    if (elapsedSec > quiz.durationSec + 2) {
      return { accepted: false, reason: 'Time expired for this question.' };
    }

    const answered = room.answeredUsersByQuiz.get(quiz.id) ?? new Set<string>();
    if (answered.has(input.userId)) {
      return { accepted: false, reason: 'You already submitted an answer.' };
    }
    answered.add(input.userId);
    room.answeredUsersByQuiz.set(quiz.id, answered);

    const isCorrect = input.selectedIndex === quiz.correctIndex;
    const speedRatio = Math.max(0, 1 - elapsedSec / quiz.durationSec);
    const speedBonus = isCorrect ? Math.round(speedRatio * 50) : 0;
    const xpEarned = isCorrect ? quiz.xpReward + speedBonus : 10; // Participation XP keeps learners engaged

    const current = room.leaderboard.get(input.userId) ?? {
      userId: input.userId,
      name: input.userName,
      role: input.role,
      xp: 0,
      correctAnswers: 0,
    };
    current.xp += xpEarned;
    if (isCorrect) current.correctAnswers += 1;
    room.leaderboard.set(input.userId, current);

    const user = this.users.get(input.userId);
    if (user) {
      user.xp += xpEarned;
    }

    return {
      accepted: true,
      isCorrect,
      xpEarned,
      correctIndex: quiz.correctIndex,
      leaderboard: this.getLeaderboard(input.roomId),
    };
  }

  endQuiz(roomId: string): PublicQuizQuestion | undefined {
    const room = this.rooms.get(roomId);
    if (!room || !room.activeQuiz) return undefined;
    room.activeQuiz.isActive = false;
    return this.toPublicQuiz(room.activeQuiz, true);
  }

  addChatMessage(input: {
    roomId: string;
    userId: string;
    userName: string;
    role: UserRole;
    text: string;
  }): ChatMessage | undefined {
    const room = this.rooms.get(input.roomId);
    if (!room) return undefined;
    const msg: ChatMessage = {
      id: randomUUID(),
      roomId: input.roomId,
      userId: input.userId,
      userName: input.userName,
      role: input.role,
      text: input.text.trim(),
      createdAt: new Date().toISOString(),
    };
    room.messages.push(msg);
    if (room.messages.length > 100) {
      room.messages.shift();
    }
    return msg;
  }

  upgradePlan(userId: string, planTier: PlanTier): { user: UserProfile; transaction: TransactionRecord } | undefined {
    const user = this.users.get(userId);
    if (!user) return undefined;
    user.planTier = planTier;
    const transaction: TransactionRecord = {
      id: randomUUID(),
      userId: user.id,
      userName: user.name,
      planTier,
      amountUsd: PLANS[planTier].priceMonthlyUsd,
      status: 'paid',
      createdAt: new Date().toISOString(),
    };
    this.transactions.unshift(transaction);
    return { user, transaction };
  }

  listTransactions(): TransactionRecord[] {
    return this.transactions;
  }

  getLeaderboard(roomId: string): LeaderboardEntry[] {
    const room = this.rooms.get(roomId);
    if (!room) return [];
    return Array.from(room.leaderboard.values())
      .sort((a, b) => b.xp - a.xp || b.correctAnswers - a.correctAnswers)
      .slice(0, 15);
  }

  private toPublicQuiz(quiz: QuizQuestion, revealAnswer = false): PublicQuizQuestion {
    return {
      id: quiz.id,
      roomId: quiz.roomId,
      prompt: quiz.prompt,
      options: quiz.options,
      durationSec: quiz.durationSec,
      xpReward: quiz.xpReward,
      startedAt: quiz.startedAt,
      isActive: quiz.isActive,
      ...(revealAnswer || !quiz.isActive ? { correctIndex: quiz.correctIndex } : {}),
    };
  }
}

export const classroomStore = new ClassroomStore();
