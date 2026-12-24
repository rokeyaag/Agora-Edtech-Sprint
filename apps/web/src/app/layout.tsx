import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'ClassArena — Gamified Live Classroom',
  description:
    'Interactive EdTech platform powered by Agora live audio/video, real-time quizzes, and XP leaderboards.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-950 text-slate-100 antialiased selection:bg-indigo-500/30">
        {children}
      </body>
    </html>
  );
}
