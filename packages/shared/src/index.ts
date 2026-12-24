export type UserRole = 'teacher' | 'student';

export type PlanTier = 'free' | 'pro' | 'academy';

export interface PlanDefinition {
  tier: PlanTier;
  name: string;
  priceMonthlyUsd: number;
  maxSeatsPerRoom: number;
  features: string[];
  recommended?: boolean;
}

export const PLANS: Record<PlanTier, PlanDefinition> = {
  free: {
    tier: 'free',
    name: 'Starter Free',
    priceMonthlyUsd: 0,
    maxSeatsPerRoom: 20,
    features: [
      'Up to 20 learners per live room',
      'Agora HD audio & video',
      'Live quizzes & XP leaderboard',
      'Community support',
    ],
  },
  pro: {
    tier: 'pro',
    name: 'Pro Educator',
    priceMonthlyUsd: 19,
    maxSeatsPerRoom: 100,
    recommended: true,
    features: [
      'Up to 100 learners per live room',
      'Unlimited interactive quizzes & polls',
      'Engagement analytics & XP exports',
      'Priority Agora low-latency routing',
    ],
  },
  academy: {
    tier: 'academy',
    name: 'Academy / Cohort',
    priceMonthlyUsd: 99,
    maxSeatsPerRoom: 500,
    features: [
      'Up to 500 learners per live room',
      'Multi-instructor classrooms',
      'Custom branding & cohort billing',
      'Dedicated DevOps SLA & support',
    ],
  },
};

export interface UserProfile {
  id: string;
  name: string;
  role: UserRole;
  planTier: PlanTier;
  xp: number;
}

export interface RoomSummary {
  id: string;
  title: string;
  subject: string;
  hostId: string;
  hostName: string;
  agoraChannel: string;
  maxSeats: number;
  activeParticipants: number;
  status: 'live' | 'scheduled';
  createdAt: string;
}

export interface AgoraTokenPayload {
  configured: boolean;
  appId: string | null;
  token: string | null;
  channel: string;
  uid: number;
  expiresAt: number;
}

export interface QuizQuestion {
  id: string;
  roomId: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  durationSec: number;
  xpReward: number;
  startedAt: number;
  isActive: boolean;
}

export interface PublicQuizQuestion {
  id: string;
  roomId: string;
  prompt: string;
  options: string[];
  durationSec: number;
  xpReward: number;
  startedAt: number;
  isActive: boolean;
  correctIndex?: number;
}

export interface LeaderboardEntry {
  userId: string;
  name: string;
  role: UserRole;
  xp: number;
  correctAnswers: number;
}

export interface ChatMessage {
  id: string;
  roomId: string;
  userId: string;
  userName: string;
  role: UserRole;
  text: string;
  createdAt: string;
}

export interface TransactionRecord {
  id: string;
  userId: string;
  userName: string;
  planTier: PlanTier;
  amountUsd: number;
  status: 'paid';
  createdAt: string;
}
