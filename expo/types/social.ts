// Types pour les fonctionnalités sociales et gamification

export type UserStatus = 'focus' | 'free' | 'offline';

export interface User {
  id: string;
  username: string;
  displayName: string;
  avatar?: string;
  email: string;
  createdAt: Date;
  updatedAt: Date;
  uniqueCode: string; // Code pour ajouter un ami
  stats: UserStats;
  status: UserStatus;
  currentTask?: string;
  fcmToken?: string; // Pour les notifications push
}

export interface UserStats {
  totalFocusMinutes: number;
  totalSessions: number;
  currentStreak: number;
  longestStreak: number;
  weeklyFocusMinutes: number; // Réinitialisé chaque lundi
  lastWeekReset: Date;
  badges: Badge[];
}

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  unlockedAt: Date;
}

export interface Friend {
  id: string;
  userId: string;
  friendId: string;
  status: 'pending' | 'accepted' | 'blocked';
  requestedAt: Date;
  acceptedAt?: Date;
  // Données dénormalisées pour affichage rapide
  friendData?: {
    username: string;
    displayName: string;
    avatar?: string;
    status: UserStatus;
    currentTask?: string;
    weeklyFocusMinutes: number;
  };
}

export interface LeaderboardEntry {
  userId: string;
  username: string;
  displayName: string;
  avatar?: string;
  weeklyFocusMinutes: number;
  rank: number;
  previousRank?: number;
  trend: 'up' | 'down' | 'stable';
  sessionsCount: number;
  lastUpdated: Date;
}

export interface WeeklyLeaderboard {
  weekId: string; // Format: YYYY-WW (ex: 2026-16)
  startDate: Date;
  endDate: Date;
  entries: LeaderboardEntry[];
  lastUpdated: Date;
}

export interface FriendRequest {
  id: string;
  fromUserId: string;
  toUserId: string;
  fromUserData: {
    username: string;
    displayName: string;
    avatar?: string;
  };
  status: 'pending' | 'accepted' | 'declined';
  createdAt: Date;
}

export interface Notification {
  id: string;
  userId: string;
  type: 'friend_request' | 'friend_accepted' | 'rank_changed' | 'overtaken' | 'badge_earned';
  title: string;
  message: string;
  data?: Record<string, unknown>;
  read: boolean;
  createdAt: Date;
}

// Helper pour générer l'ID de semaine
export function getCurrentWeekId(): string {
  const now = new Date();
  const year = now.getFullYear();
  const week = getWeekNumber(now);
  return `${year}-${week.toString().padStart(2, '0')}`;
}

function getWeekNumber(date: Date): number {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  return Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
}

// Helper pour obtenir le prochain lundi minuit
export function getNextMondayMidnight(): Date {
  const now = new Date();
  const day = now.getDay();
  const daysUntilMonday = day === 0 ? 1 : 8 - day;
  const nextMonday = new Date(now);
  nextMonday.setDate(now.getDate() + daysUntilMonday);
  nextMonday.setHours(0, 0, 0, 0);
  return nextMonday;
}
