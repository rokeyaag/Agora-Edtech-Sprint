'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight, Flame, GraduationCap, Radio, Trophy, Users } from 'lucide-react';
import type { UserProfile, UserRole } from '@classarena/shared';
import { apiRequest, setStoredUser } from '@/lib/api';

export default function LandingPage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [loadingRole, setLoadingRole] = useState<UserRole | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleDemoLogin(role: UserRole) {
    setError(null);
    setLoadingRole(role);
    const fallbackName = role === 'teacher' ? 'Prof. Ariya' : 'Alex Learner';
    try {
      const data = await apiRequest<{ user: UserProfile }>('/api/auth/demo-login', {
        method: 'POST',
        body: JSON.stringify({
          name: name.trim() || fallbackName,
          role,
        }),
      });
      setStoredUser(data.user);
      router.push('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to reach API server');
    } finally {
      setLoadingRole(null);
    }
  }

  return (
    <div className="min-h-screen bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-950/60 via-slate-950 to-slate-950">
      <div className="mx-auto flex max-w-6xl flex-col px-4 py-10 sm:px-6 lg:py-16">
        <div className="mb-8 inline-flex w-fit items-center gap-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3.5 py-1.5 text-xs font-medium text-indigo-300">
          <Radio className="h-3.5 w-3.5 animate-pulse text-emerald-400" />
          <span>Agora EdTech Sprint · Real-Time Video + Gamified Learning</span>
        </div>

        <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7">
            <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl">
              Turn Every Live Class into an{' '}
              <span className="bg-gradient-to-r from-indigo-400 via-violet-400 to-emerald-400 bg-clip-text text-transparent">
                Interactive Arena
              </span>
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
              ClassArena combines ultra-low-latency Agora live classrooms with real-time quiz
              battles, speed-bonus XP leaderboards, and built-in SaaS cohort monetization.
            </p>

            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-slate-800/80 bg-slate-900/60 p-4">
                <Users className="h-5 w-5 text-indigo-400" />
                <h3 className="mt-2.5 text-sm font-semibold text-white">Live Agora Stage</h3>
                <p className="mt-1 text-xs text-slate-400">
                  Server-signed RTC tokens & real-time audio/video rooms.
                </p>
              </div>
              <div className="rounded-2xl border border-slate-800/80 bg-slate-900/60 p-4">
                <Flame className="h-5 w-5 text-amber-400" />
                <h3 className="mt-2.5 text-sm font-semibold text-white">Quiz & XP Battles</h3>
                <p className="mt-1 text-xs text-slate-400">
                  Push live questions with countdowns and speed-bonus XP.
                </p>
              </div>
              <div className="rounded-2xl border border-slate-800/80 bg-slate-900/60 p-4">
                <Trophy className="h-5 w-5 text-emerald-400" />
                <h3 className="mt-2.5 text-sm font-semibold text-white">SaaS Monetization</h3>
                <p className="mt-1 text-xs text-slate-400">
                  Tiered seat limits & instant educator plan upgrades.
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-6 shadow-2xl shadow-indigo-950/30 backdrop-blur sm:p-8">
              <div className="flex items-center gap-2.5">
                <GraduationCap className="h-6 w-6 text-indigo-400" />
                <h2 className="text-xl font-bold text-white">1-Click Demo Access</h2>
              </div>
              <p className="mt-1.5 text-sm text-slate-400">
                Enter your display name (optional) and jump straight into a live classroom.
              </p>

              <div className="mt-5">
                <label htmlFor="displayName" className="block text-xs font-medium text-slate-300">
                  Display Name
                </label>
                <input
                  id="displayName"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Sarah or Prof. Rahman"
                  className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
                />
              </div>

              {error && (
                <div className="mt-4 rounded-xl border border-rose-500/40 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-300">
                  {error}
                </div>
              )}

              <div className="mt-6 space-y-3">
                <button
                  onClick={() => handleDemoLogin('teacher')}
                  disabled={loadingRole !== null}
                  className="flex w-full items-center justify-between rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-indigo-500 disabled:opacity-60"
                >
                  <span>
                    {loadingRole === 'teacher' ? 'Entering...' : 'Continue as Teacher (Host)'}
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </button>

                <button
                  onClick={() => handleDemoLogin('student')}
                  disabled={loadingRole !== null}
                  className="flex w-full items-center justify-between rounded-xl border border-slate-700 bg-slate-800/80 px-4 py-3 text-sm font-semibold text-slate-100 transition hover:border-slate-600 hover:bg-slate-800 disabled:opacity-60"
                >
                  <span>
                    {loadingRole === 'student' ? 'Entering...' : 'Continue as Student (Learner)'}
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>

              <p className="mt-4 text-center text-[11px] text-slate-500">
                Tip: Open two browser tabs (one Teacher, one Student) to experience real-time quizzes
                and live video together.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
