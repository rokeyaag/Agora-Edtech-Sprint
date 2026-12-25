import type { Server as HttpServer } from 'node:http';
import { Server as SocketServer } from 'socket.io';
import type { UserRole } from '@classarena/shared';
import { env } from '../config/env.js';
import { classroomStore } from '../store/memoryStore.js';

export function attachSocketServer(httpServer: HttpServer): SocketServer {
  const corsOrigin =
    env.CORS_ORIGIN.trim() === '*'
      ? true
      : env.CORS_ORIGIN.split(',').map((s) => s.trim());
  const io = new SocketServer(httpServer, {
    cors: {
      origin: corsOrigin,
      methods: ['GET', 'POST'],
    },
  });

  io.on('connection', (socket) => {
    socket.on(
      'room:join',
      (payload: { roomId: string; userId: string; name: string; role: UserRole }) => {
        const snapshot = classroomStore.joinSocket(payload.roomId, socket.id, {
          userId: payload.userId,
          name: payload.name,
          role: payload.role,
        });
        if (!snapshot) {
          socket.emit('room:error', { message: 'Classroom not found.' });
          return;
        }
        socket.join(payload.roomId);
        socket.emit('room:state', snapshot);
        io.to(payload.roomId).emit('room:participants', {
          participants: snapshot.participants,
        });
      }
    );

    socket.on(
      'quiz:launch',
      (payload: {
        roomId: string;
        prompt: string;
        options: string[];
        correctIndex: number;
        durationSec: number;
      }) => {
        const quiz = classroomStore.launchQuiz(payload);
        if (!quiz) return;
        io.to(payload.roomId).emit('quiz:started', { quiz });
      }
    );

    socket.on(
      'quiz:answer',
      (payload: {
        roomId: string;
        quizId: string;
        userId: string;
        userName: string;
        role: UserRole;
        selectedIndex: number;
      }) => {
        const result = classroomStore.submitQuizAnswer(payload);
        if (!result.accepted) {
          socket.emit('quiz:rejected', { reason: result.reason });
          return;
        }
        socket.emit('quiz:feedback', {
          isCorrect: result.isCorrect,
          xpEarned: result.xpEarned,
          correctIndex: result.correctIndex,
        });
        io.to(payload.roomId).emit('leaderboard:updated', {
          leaderboard: result.leaderboard,
        });
      }
    );

    socket.on('quiz:end', (payload: { roomId: string }) => {
      const quiz = classroomStore.endQuiz(payload.roomId);
      if (!quiz) return;
      io.to(payload.roomId).emit('quiz:ended', { quiz });
    });

    socket.on(
      'chat:send',
      (payload: { roomId: string; userId: string; userName: string; role: UserRole; text: string }) => {
        if (!payload.text.trim()) return;
        const message = classroomStore.addChatMessage(payload);
        if (!message) return;
        io.to(payload.roomId).emit('chat:message', { message });
      }
    );

    socket.on('reaction:send', (payload: { roomId: string; userName: string; emoji: string }) => {
      io.to(payload.roomId).emit('reaction:burst', {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        userName: payload.userName,
        emoji: payload.emoji,
      });
    });

    socket.on('disconnect', () => {
      const affectedRooms = classroomStore.leaveSocket(socket.id);
      for (const roomId of affectedRooms) {
        io.to(roomId).emit('room:participants', {
          participants: classroomStore.getParticipants(roomId),
        });
      }
    });
  });

  return io;
}
