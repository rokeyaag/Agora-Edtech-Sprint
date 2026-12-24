'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { io, type Socket } from 'socket.io-client';
import { ArrowLeft, MessageSquare, Send, Sparkles } from 'lucide-react';
import type {
  AgoraTokenPayload,
  ChatMessage,
  LeaderboardEntry,
  PublicQuizQuestion,
  RoomSummary,
  UserProfile,
  UserRole,
} from '@classarena/shared';
import { AgoraStage } from '@/components/AgoraStage';
import { Navbar } from '@/components/Navbar';
import { QuizPanel } from '@/components/QuizPanel';
import { API_URL, apiRequest, getStoredUser } from '@/lib/api';

const QUICK_REACTIONS = ['🔥', '👏', '💡', '🎉'];

export default function ClassroomArenaPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const roomId = params.id;

  const [user, setUser] = useState<UserProfile | null>(null);
  const [room, setRoom] = useState<RoomSummary | null>(null);
  const [agora, setAgora] = useState<AgoraTokenPayload | null>(null);
  const [participants, setParticipants] = useState<
    Array<{ userId: string; name: string; role: UserRole }>
  >([]);
  const [activeQuiz, setActiveQuiz] = useState<PublicQuizQuestion | null>(null);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [feedback, setFeedback] = useState<{
    isCorrect: boolean;
    xpEarned: number;
    correctIndex: number;
  } | null>(null);
  const [reactions, setReactions] = useState<Array<{ id: string; userName: string; emoji: string }>>(
    []
  );
  const [tab, setTab] = useState<'quiz' | 'chat'>('quiz');
  const [chatInput, setChatInput] = useState('');
  const [error, setError] = useState<string | null>(null);

  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    const stored = getStoredUser();
    if (!stored) {
      router.replace('/');
      return;
    }
    setUser(stored);

    let active = true;

    async function initRoom() {
      try {
        const [roomData, tokenData] = await Promise.all([
          apiRequest<{ room: RoomSummary }>(`/api/rooms/${roomId}`),
          apiRequest<{ agora: AgoraTokenPayload }>(`/api/rooms/${roomId}/token`, {
            method: 'POST',
            body: JSON.stringify({ userId: stored!.id }),
          }),
        ]);
        if (!active) return;
        setRoom(roomData.room);
        setAgora(tokenData.agora);
      } catch (err) {
        if (active) {
          setError(err instanceof Error ? err.message : 'Unable to join classroom');
        }
      }
    }

    void initRoom();

    const socket = io(API_URL, { transports: ['websocket', 'polling'] });
    socketRef.current = socket;

    socket.on('connect', () => {
      socket.emit('room:join', {
        roomId,
        userId: stored.id,
        name: stored.name,
        role: stored.role,
      });
    });

    socket.on(
      'room:state',
      (state: {
        participants: Array<{ userId: string; name: string; role: UserRole }>;
        activeQuiz: PublicQuizQuestion | null;
        leaderboard: LeaderboardEntry[];
        messages: ChatMessage[];
      }) => {
        setParticipants(state.participants);
        setActiveQuiz(state.activeQuiz);
        setLeaderboard(state.leaderboard);
        setMessages(state.messages);
      }
    );

    socket.on(
      'room:participants',
      (data: { participants: Array<{ userId: string; name: string; role: UserRole }> }) => {
        setParticipants(data.participants);
      }
    );

    socket.on('quiz:started', (data: { quiz: PublicQuizQuestion }) => {
      setFeedback(null);
      setActiveQuiz(data.quiz);
      setTab('quiz');
    });

    socket.on(
      'quiz:feedback',
      (data: { isCorrect: boolean; xpEarned: number; correctIndex: number }) => {
        setFeedback(data);
      }
    );

    socket.on('quiz:ended', (data: { quiz: PublicQuizQuestion }) => {
      setActiveQuiz(data.quiz);
    });

    socket.on('leaderboard:updated', (data: { leaderboard: LeaderboardEntry[] }) => {
      setLeaderboard(data.leaderboard);
    });

    socket.on('chat:message', (data: { message: ChatMessage }) => {
      setMessages((prev) => [...prev, data.message]);
    });

    socket.on('reaction:burst', (reaction: { id: string; userName: string; emoji: string }) => {
      setReactions((prev) => [...prev.slice(-6), reaction]);
      setTimeout(() => {
        setReactions((prev) => prev.filter((item) => item.id !== reaction.id));
      }, 2200);
    });

    return () => {
      active = false;
      socket.disconnect();
    };
  }, [roomId, router]);

  function handleSendChat(e: React.FormEvent) {
    e.preventDefault();
    if (!chatInput.trim() || !user || !socketRef.current) return;
    socketRef.current.emit('chat:send', {
      roomId,
      userId: user.id,
      userName: user.name,
      role: user.role,
      text: chatInput,
    });
    setChatInput('');
  }

  return (
    <div className="min-h-screen bg-slate-950">
      <Navbar user={user} />

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-300 hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back
            </Link>
            <div>
              <h1 className="text-lg font-bold text-white sm:text-xl">
                {room?.title ?? 'Loading Classroom...'}
              </h1>
              <p className="text-xs text-slate-400">
                {room ? `${room.subject} · Host: ${room.hostName}` : ''}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {QUICK_REACTIONS.map((emoji) => (
              <button
                key={emoji}
                onClick={() =>
                  socketRef.current?.emit('reaction:send', {
                    roomId,
                    userName: user?.name ?? 'Guest',
                    emoji,
                  })
                }
                className="rounded-xl border border-slate-800 bg-slate-900 px-2.5 py-1.5 text-base transition hover:scale-110 hover:border-slate-700"
                title="Send live reaction"
              >
                {emoji}
              </button>
            ))}
          </div>
        </div>

        {error ? (
          <div className="rounded-2xl border border-rose-500/40 bg-rose-500/10 p-6 text-sm text-rose-200">
            {error}
          </div>
        ) : (
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="lg:col-span-8">
              {user && (
                <AgoraStage
                  agora={agora}
                  currentUser={{ userId: user.id, name: user.name, role: user.role }}
                  participants={participants}
                  reactions={reactions}
                />
              )}
            </div>

            <aside className="flex flex-col rounded-3xl border border-slate-800 bg-slate-900/70 p-4 lg:col-span-4">
              <div className="mb-4 grid grid-cols-2 gap-2 rounded-xl bg-slate-950 p-1">
                <button
                  onClick={() => setTab('quiz')}
                  className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition ${
                    tab === 'quiz'
                      ? 'bg-indigo-600 text-white'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Quiz &amp; XP
                </button>
                <button
                  onClick={() => setTab('chat')}
                  className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition ${
                    tab === 'chat'
                      ? 'bg-indigo-600 text-white'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <MessageSquare className="h-3.5 w-3.5" />
                  Live Chat ({messages.length})
                </button>
              </div>

              {tab === 'quiz' && user ? (
                <QuizPanel
                  role={user.role}
                  activeQuiz={activeQuiz}
                  leaderboard={leaderboard}
                  feedback={feedback}
                  onLaunchQuiz={(payload) =>
                    socketRef.current?.emit('quiz:launch', { roomId, ...payload })
                  }
                  onSubmitAnswer={(quizId, selectedIndex) =>
                    socketRef.current?.emit('quiz:answer', {
                      roomId,
                      quizId,
                      userId: user.id,
                      userName: user.name,
                      role: user.role,
                      selectedIndex,
                    })
                  }
                  onEndQuiz={() => socketRef.current?.emit('quiz:end', { roomId })}
                />
              ) : (
                <div className="flex flex-1 flex-col justify-between">
                  <div className="max-h-[380px] space-y-2.5 overflow-y-auto pr-1">
                    {messages.map((msg) => (
                      <div
                        key={msg.id}
                        className="rounded-xl border border-slate-800/80 bg-slate-950/70 px-3 py-2 text-xs"
                      >
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="font-semibold text-indigo-300">
                            {msg.userName}{' '}
                            <span className="text-slate-500">({msg.role})</span>
                          </span>
                        </div>
                        <p className="mt-1 text-slate-200">{msg.text}</p>
                      </div>
                    ))}
                  </div>

                  <form onSubmit={handleSendChat} className="mt-3 flex gap-2">
                    <input
                      type="text"
                      value={chatInput}
                      onChange={(e) => setChatInput(e.target.value)}
                      placeholder="Ask a question..."
                      className="flex-1 rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="rounded-xl bg-indigo-600 px-3 py-2 text-white transition hover:bg-indigo-500"
                    >
                      <Send className="h-4 w-4" />
                    </button>
                  </form>
                </div>
              )}
            </aside>
          </div>
        )}
      </main>
    </div>
  );
}
