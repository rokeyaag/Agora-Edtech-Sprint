'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Crown, GraduationCap, LogOut, Sparkles } from 'lucide-react';
import type { UserProfile } from '@classarena/shared';
import { clearStoredUser } from '@/lib/api';

interface NavbarProps {
  user: UserProfile | null;
}

export function Navbar({ user }: NavbarProps) {
  const router = useRouter();

  function handleLogout() {
    clearStoredUser();
    router.push('/');
  }

  return (
    <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-slate-950/90 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
        <Link href={user ? '/dashboard' : '/'} className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 shadow-lg shadow-indigo-500/20">
            <Sparkles className="h-5 w-5 text-white" />
          </div>
          <div>
            <span className="text-lg font-bold tracking-tight text-white">ClassArena</span>
            <span className="ml-2 hidden rounded-full border border-indigo-500/30 bg-indigo-500/10 px-2 py-0.5 text-[11px] font-medium text-indigo-300 sm:inline-block">
              Agora EdTech
            </span>
          </div>
        </Link>

        <nav className="flex items-center gap-3 sm:gap-5">
          {user && (
            <>
              <Link
                href="/dashboard"
                className="text-sm font-medium text-slate-300 transition hover:text-white"
              >
                Classrooms
              </Link>
              <Link
                href="/pricing"
                className="flex items-center gap-1 text-sm font-medium text-amber-300 transition hover:text-amber-200"
              >
                <Crown className="h-4 w-4" />
                <span>Plans</span>
              </Link>
              <div className="hidden items-center gap-2 rounded-full border border-slate-800 bg-slate-900 px-3 py-1 sm:flex">
                <GraduationCap className="h-4 w-4 text-indigo-400" />
                <span className="text-xs font-medium text-slate-200">{user.name}</span>
                <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] uppercase tracking-wider text-slate-400">
                  {user.role} · {user.planTier}
                </span>
              </div>
              <button
                onClick={handleLogout}
                title="Switch user"
                className="flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-slate-300 transition hover:border-slate-700 hover:text-white"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Switch</span>
              </button>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
