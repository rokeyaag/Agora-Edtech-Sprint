'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Check, Crown, Receipt } from 'lucide-react';
import {
  PLANS,
  type PlanTier,
  type TransactionRecord,
  type UserProfile,
} from '@classarena/shared';
import { Navbar } from '@/components/Navbar';
import { apiRequest, getStoredUser, setStoredUser } from '@/lib/api';

export default function PricingPage() {
  const router = useRouter();
  const [user, setUser] = useState<UserProfile | null>(null);
  const [transactions, setTransactions] = useState<TransactionRecord[]>([]);
  const [upgrading, setUpgrading] = useState<PlanTier | null>(null);
  const [banner, setBanner] = useState<string | null>(null);

  useEffect(() => {
    const stored = getStoredUser();
    if (!stored) {
      router.replace('/');
      return;
    }
    setUser(stored);
    void apiRequest<{ transactions: TransactionRecord[] }>('/api/billing/transactions').then(
      (res) => setTransactions(res.transactions)
    );
  }, [router]);

  async function handleCheckout(planTier: PlanTier) {
    if (!user) return;
    setUpgrading(planTier);
    setBanner(null);
    try {
      const res = await apiRequest<{ user: UserProfile; transaction: TransactionRecord }>(
        '/api/billing/checkout',
        {
          method: 'POST',
          body: JSON.stringify({ userId: user.id, planTier }),
        }
      );
      setUser(res.user);
      setStoredUser(res.user);
      setTransactions((prev) => [res.transaction, ...prev]);
      setBanner(`Upgraded to ${PLANS[planTier].name}! Room seat limits unlocked immediately.`);
    } finally {
      setUpgrading(null);
    }
  }

  return (
    <div className="min-h-screen bg-slate-950">
      <Navbar user={user} />

      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-xs font-semibold text-amber-300">
            <Crown className="h-3.5 w-3.5" />
            B2B & Educator SaaS Monetization
          </span>
          <h1 className="mt-4 text-3xl font-extrabold text-white sm:text-4xl">
            Scalable Classroom Plans
          </h1>
          <p className="mx-auto mt-2 max-w-2xl text-sm text-slate-400">
            Start free with up to 20 students, then upgrade for larger cohorts, priority Agora
            low-latency routing, and engagement analytics.
          </p>
        </div>

        {banner && (
          <div className="mx-auto mt-6 max-w-2xl rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-center text-sm text-emerald-300">
            {banner}
          </div>
        )}

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {Object.values(PLANS).map((plan) => {
            const isCurrent = user?.planTier === plan.tier;
            return (
              <div
                key={plan.tier}
                className={`flex flex-col justify-between rounded-3xl border p-6 ${
                  plan.recommended
                    ? 'border-indigo-500 bg-indigo-950/20 shadow-xl shadow-indigo-950/30'
                    : 'border-slate-800 bg-slate-900/60'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <h2 className="text-lg font-bold text-white">{plan.name}</h2>
                    {plan.recommended && (
                      <span className="rounded-full bg-indigo-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-300">
                        Most Popular
                      </span>
                    )}
                  </div>
                  <div className="mt-4 flex items-baseline gap-1">
                    <span className="text-4xl font-extrabold text-white">
                      ${plan.priceMonthlyUsd}
                    </span>
                    <span className="text-xs text-slate-400">/month</span>
                  </div>
                  <ul className="mt-6 space-y-3">
                    {plan.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2.5 text-sm text-slate-300">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  onClick={() => handleCheckout(plan.tier)}
                  disabled={isCurrent || upgrading !== null}
                  className={`mt-8 w-full rounded-xl py-2.5 text-sm font-semibold transition ${
                    isCurrent
                      ? 'border border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                      : 'bg-indigo-600 text-white hover:bg-indigo-500 disabled:opacity-60'
                  }`}
                >
                  {isCurrent
                    ? 'Current Active Plan'
                    : upgrading === plan.tier
                      ? 'Processing Demo Checkout...'
                      : `Switch to ${plan.name}`}
                </button>
              </div>
            );
          })}
        </div>

        <section className="mt-12 rounded-2xl border border-slate-800 bg-slate-900/50 p-6">
          <div className="flex items-center gap-2">
            <Receipt className="h-4 w-4 text-slate-400" />
            <h3 className="text-sm font-semibold text-white">Recent Demo Checkout Transactions</h3>
          </div>
          {transactions.length === 0 ? (
            <p className="mt-3 text-xs text-slate-500">
              No upgrades processed yet. Click any plan above to test instant SaaS checkout.
            </p>
          ) : (
            <div className="mt-4 divide-y divide-slate-800/80">
              {transactions.slice(0, 5).map((tx) => (
                <div key={tx.id} className="flex items-center justify-between py-2.5 text-xs">
                  <span className="text-slate-300">
                    {tx.userName} upgraded to <strong className="uppercase">{tx.planTier}</strong>
                  </span>
                  <span className="font-semibold text-emerald-400">
                    ${tx.amountUsd}/mo · {tx.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
