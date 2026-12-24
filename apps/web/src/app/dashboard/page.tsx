'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, Crown, Plus, Radio, Users } from 'lucide-react';
import { PLANS, type RoomSummary, type UserProfile } from '@classarena/shared';
import { Navbar } from '@/components/Navbar';
import { apiRequest, getStoredUser, setStoredUser } from '@/lib/api';

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<UserProfile | null>(null);
  const [rooms, setRooms] = useState<RoomSummary[]>([]);
  const [loading, setLoading] = useState(true);

  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState('');
  const [maxSeats, setMaxSeats] = useState(20);
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);

  const loadData = useCallback(async (currentUser: UserProfile) => {
    try {
      const [roomsData, userData] = await Promise.all([
        apiRequest<{ rooms: RoomSummary[] }>('/api/rooms'),
        apiRequest<{ user: UserProfile }>(`/api/users/${currentUser.id}`).catch(() => ({
          user: currentUser,
        })),
      ]);
      setRooms(roomsData.rooms);
      setUser(userData.user);
      setStoredUser(userData.user);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const stored = getStoredUser();
    if (!stored) {
      router.replace('/');
      return;
    }
    setUser(stored);
    void loadData(stored);
  }, [loadData, router]);

  async function handleCreateRoom(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    setCreateError(null);
    setCreating(true);
    try {
      const res = await apiRequest<{ room: RoomSummary }>('/api/rooms', {
        method: 'POST',
        body: JSON.stringify({
          title,
          subject,
          hostId: user.id,
          maxSeats,
        }),
      });
      setRooms((prev) => [res.room, ...prev]);
      setTitle('');
      setSubject('');
      router.push(`/room/${res.room.id}`);
    } catch (err) {
      setCreateError(err instanceof Error ? err.message : 'Failed to create room');
    } finally {
      setCreating(false);
    }
  }

  const plan = user ? PLANS[user.planTier] : PLANS.free;

  return (
    <div className="min-h-screen bg-slate-950">
      <Navbar user={user} />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-800 bg-slate-900/60 p-6 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold text-white">Live Classrooms</h1>
            <p className="mt-1 text-sm text-slate-400">
              Join an active session or launch a new gamified Agora classroom.
            </p>
          </div>
          {user && (
            <div className="flex items-center gap-3">
              <div className="rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2 text-xs">
                <span className="text-slate-400">Current Plan: </span>
                <span className="font-semibold text-indigo-300">
                  {plan.name} (up to {plan.maxSeatsPerRoom} seats)
                </span>
              </div>
              <Link
                href="/pricing"
                className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500/15 px-3.5 py-2 text-xs font-semibold text-amber-300 ring-1 ring-amber-500/30 transition hover:bg-amber-500/25"
              >
                <Crown className="h-3.5 w-3.5" />
                Upgrade
              </Link>
            </div>
          )}
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-12">
          <section className="lg:col-span-8">
            <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-slate-400">
              Active Arenas ({rooms.length})
            </h2>

            {loading ? (
              <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-8 text-center text-sm text-slate-400">
                Loading live classrooms...
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                {rooms.map((room) => (
                  <div
                    key={room.id}
                    className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/70 p-5 transition hover:border-indigo-500/50"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-300">
                          <Radio className="h-3 w-3 animate-pulse" />
                          LIVE
                        </span>
                        <span className="text-xs text-slate-400">{room.subject}</span>
                      </div>
                      <h3 className="mt-3 text-lg font-semibold text-white">{room.title}</h3>
                      <p className="mt-1 text-xs text-slate-400">Host: {room.hostName}</p>
                    </div>

                    <div className="mt-5 flex items-center justify-between border-t border-slate-800/80 pt-4">
                      <span className="flex items-center gap-1.5 text-xs text-slate-300">
                        <Users className="h-3.5 w-3.5 text-indigo-400" />
                        {room.activeParticipants} / {room.maxSeats} seats
                      </span>
                      <Link
                        href={`/room/${room.id}`}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-indigo-500"
                      >
                        Enter Arena
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <aside className="lg:col-span-4">
            <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
              <div className="flex items-center gap-2">
                <Plus className="h-5 w-5 text-indigo-400" />
                <h2 className="text-base font-bold text-white">Create Classroom</h2>
              </div>
              <p className="mt-1 text-xs text-slate-400">
                Launch a new live room. Seat capacity scales with your SaaS plan.
              </p>

              <form onSubmit={handleCreateRoom} className="mt-5 space-y-4">
                <div>
                  <label className="block text-xs font-medium text-slate-300">Session Title</label>
                  <input
                    required
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Full-Stack Bootcamp Q&A"
                    className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300">Subject</label>
                  <input
                    required
                    type="text"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="e.g. Web Engineering"
                    className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300">
                    Seat Capacity (Plan max: {plan.maxSeatsPerRoom})
                  </label>
                  <input
                    type="number"
                    min={2}
                    max={500}
                    value={maxSeats}
                    onChange={(e) => setMaxSeats(Number(e.target.value))}
                    className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
                  />
                </div>

                {createError && (
                  <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-3 text-xs text-amber-200">
                    <p>{createError}</p>
                    <Link
                      href="/pricing"
                      className="mt-2 inline-block font-semibold text-amber-300 underline"
                    >
                      Upgrade Plan Now →
                    </Link>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={creating}
                  className="w-full rounded-xl bg-indigo-600 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-500 disabled:opacity-60"
                >
                  {creating ? 'Launching...' : 'Launch Live Room'}
                </button>
              </form>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}
