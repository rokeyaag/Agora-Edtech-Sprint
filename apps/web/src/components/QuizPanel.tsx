'use client';

import { useEffect, useState } from 'react';
import { Award, CheckCircle2, Flame, Play, Square, Trophy } from 'lucide-react';
import type { LeaderboardEntry, PublicQuizQuestion, UserRole } from '@classarena/shared';

interface QuizPanelProps {
  role: UserRole;
  activeQuiz: PublicQuizQuestion | null;
  leaderboard: LeaderboardEntry[];
  feedback: { isCorrect: boolean; xpEarned: number; correctIndex: number } | null;
  onLaunchQuiz: (payload: {
    prompt: string;
    options: string[];
    correctIndex: number;
    durationSec: number;
  }) => void;
  onSubmitAnswer: (quizId: string, selectedIndex: number) => void;
  onEndQuiz: () => void;
}

const PRESET_QUIZ = {
  prompt: 'Which technology enables sub-second live video classrooms in ClassArena?',
  options: ['SMTP Email', 'Agora Real-Time WebRTC', 'Static FTP', 'Batch CSV'],
  correctIndex: 1,
  durationSec: 25,
};

export function QuizPanel({
  role,
  activeQuiz,
  leaderboard,
  feedback,
  onLaunchQuiz,
  onSubmitAnswer,
  onEndQuiz,
}: QuizPanelProps) {
  const [prompt, setPrompt] = useState(PRESET_QUIZ.prompt);
  const [options, setOptions] = useState<string[]>(PRESET_QUIZ.options);
  const [correctIndex, setCorrectIndex] = useState(PRESET_QUIZ.correctIndex);
  const [selected, setSelected] = useState<number | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(0);

  useEffect(() => {
    setSelected(null);
  }, [activeQuiz?.id]);

  useEffect(() => {
    if (!activeQuiz?.isActive) {
      setSecondsLeft(0);
      return;
    }
    const update = () => {
      const elapsed = Math.floor((Date.now() - activeQuiz.startedAt) / 1000);
      setSecondsLeft(Math.max(0, activeQuiz.durationSec - elapsed));
    };
    update();
    const timer = setInterval(update, 500);
    return () => clearInterval(timer);
  }, [activeQuiz]);

  function handleOptionChange(idx: number, val: string) {
    setOptions((prev) => prev.map((item, i) => (i === idx ? val : item)));
  }

  return (
    <div className="space-y-5">
      {/* Live Quiz Card */}
      <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Flame className="h-4 w-4 text-amber-400" />
            <h3 className="text-sm font-bold text-white">Live Quiz Arena</h3>
          </div>
          {activeQuiz?.isActive && (
            <span className="rounded-full bg-amber-500/15 px-2.5 py-0.5 text-xs font-bold text-amber-300">
              {secondsLeft}s left
            </span>
          )}
        </div>

        {activeQuiz ? (
          <div className="mt-3 space-y-3">
            <p className="text-sm font-medium text-slate-100">{activeQuiz.prompt}</p>
            <div className="space-y-2">
              {activeQuiz.options.map((opt, idx) => {
                const isChosen = selected === idx;
                const revealedCorrect = activeQuiz.correctIndex === idx || feedback?.correctIndex === idx;
                return (
                  <button
                    key={idx}
                    disabled={!activeQuiz.isActive || selected !== null || role === 'teacher'}
                    onClick={() => {
                      setSelected(idx);
                      onSubmitAnswer(activeQuiz.id, idx);
                    }}
                    className={`flex w-full items-center justify-between rounded-xl border px-3 py-2 text-left text-xs font-medium transition ${
                      revealedCorrect
                        ? 'border-emerald-500 bg-emerald-500/15 text-emerald-200'
                        : isChosen
                          ? 'border-indigo-500 bg-indigo-500/20 text-indigo-200'
                          : 'border-slate-800 bg-slate-900 text-slate-200 hover:border-slate-700'
                    }`}
                  >
                    <span>
                      {String.fromCharCode(65 + idx)}. {opt}
                    </span>
                    {revealedCorrect && <CheckCircle2 className="h-4 w-4 text-emerald-400" />}
                  </button>
                );
              })}
            </div>

            {feedback && (
              <div
                className={`rounded-xl px-3 py-2 text-xs font-semibold ${
                  feedback.isCorrect
                    ? 'bg-emerald-500/15 text-emerald-300'
                    : 'bg-amber-500/15 text-amber-300'
                }`}
              >
                {feedback.isCorrect
                  ? `Correct! +${feedback.xpEarned} XP earned (includes speed bonus)`
                  : `Nice try! +${feedback.xpEarned} participation XP earned`}
              </div>
            )}

            {role === 'teacher' && activeQuiz.isActive && (
              <button
                onClick={onEndQuiz}
                className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-rose-600/80 py-2 text-xs font-semibold text-white transition hover:bg-rose-600"
              >
                <Square className="h-3.5 w-3.5" />
                End Quiz &amp; Reveal Answer
              </button>
            )}
          </div>
        ) : role === 'teacher' ? (
          <div className="mt-3 space-y-2.5">
            <input
              type="text"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              className="w-full rounded-xl border border-slate-800 bg-slate-900 px-3 py-2 text-xs text-white focus:border-indigo-500 focus:outline-none"
              placeholder="Quiz question..."
            />
            <div className="grid grid-cols-2 gap-2">
              {options.map((opt, idx) => (
                <div key={idx} className="flex items-center gap-1">
                  <input
                    type="radio"
                    name="correctOption"
                    checked={correctIndex === idx}
                    onChange={() => setCorrectIndex(idx)}
                    title="Mark as correct"
                  />
                  <input
                    type="text"
                    value={opt}
                    onChange={(e) => handleOptionChange(idx, e.target.value)}
                    className="w-full rounded-lg border border-slate-800 bg-slate-900 px-2 py-1.5 text-[11px] text-slate-200 focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              ))}
            </div>
            <button
              onClick={() =>
                onLaunchQuiz({
                  prompt,
                  options,
                  correctIndex,
                  durationSec: 25,
                })
              }
              className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-indigo-600 py-2 text-xs font-semibold text-white transition hover:bg-indigo-500"
            >
              <Play className="h-3.5 w-3.5" />
              Launch Live Quiz (25s)
            </button>
          </div>
        ) : (
          <p className="mt-3 text-xs text-slate-400">
            Waiting for the host to launch the next live quiz battle...
          </p>
        )}
      </div>

      {/* XP Leaderboard */}
      <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4">
        <div className="mb-3 flex items-center gap-2">
          <Trophy className="h-4 w-4 text-emerald-400" />
          <h3 className="text-sm font-bold text-white">Live XP Leaderboard</h3>
        </div>

        {leaderboard.length === 0 ? (
          <p className="text-xs text-slate-500">No XP scored yet.</p>
        ) : (
          <div className="space-y-2">
            {leaderboard.slice(0, 6).map((entry, index) => (
              <div
                key={entry.userId}
                className="flex items-center justify-between rounded-xl border border-slate-800/80 bg-slate-900/70 px-3 py-2 text-xs"
              >
                <div className="flex items-center gap-2">
                  <span
                    className={`flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold ${
                      index === 0
                        ? 'bg-amber-400/20 text-amber-300'
                        : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    {index + 1}
                  </span>
                  <span className="font-medium text-slate-200">{entry.name}</span>
                </div>
                <span className="flex items-center gap-1 font-bold text-emerald-400">
                  <Award className="h-3.5 w-3.5" />
                  {entry.xp} XP
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
