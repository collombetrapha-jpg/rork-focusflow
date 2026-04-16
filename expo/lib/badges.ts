// Système de badges et récompenses
import type { Badge } from '@/types/social';

export const BADGES = {
  // Badges de débutant
  FIRST_STEP: {
    id: 'first_step',
    name: 'Premier Pas',
    description: 'Complétez votre première session de focus',
    icon: '🎯',
    requirement: { type: 'sessions', value: 1 },
  },
  
  // Badges de sessions
  FOCUS_ROOKIE: {
    id: 'focus_rookie',
    name: 'Apprenti Focus',
    description: 'Complétez 5 sessions de focus',
    icon: '⚡',
    requirement: { type: 'sessions', value: 5 },
  },
  FOCUS_WARRIOR: {
    id: 'focus_warrior',
    name: 'Guerrier du Focus',
    description: 'Complétez 25 sessions de focus',
    icon: '🔥',
    requirement: { type: 'sessions', value: 25 },
  },
  FOCUS_MASTER: {
    id: 'focus_master',
    name: 'Maître du Deep Work',
    description: 'Complétez 100 sessions de focus',
    icon: '👑',
    requirement: { type: 'sessions', value: 100 },
  },
  
  // Badges de temps
  TIME_TRAVELER: {
    id: 'time_traveler',
    name: 'Voyageur Temporel',
    description: 'Accumulez 1 heure de focus total',
    icon: '⏰',
    requirement: { type: 'minutes', value: 60 },
  },
  DEEP_DIVER: {
    id: 'deep_diver',
    name: 'Plongeur Profond',
    description: 'Accumulez 5 heures de focus total',
    icon: '🌊',
    requirement: { type: 'minutes', value: 300 },
  },
  FLOW_STATE: {
    id: 'flow_state',
    name: 'État de Flow',
    description: 'Accumulez 24 heures de focus total',
    icon: '🧘',
    requirement: { type: 'minutes', value: 1440 },
  },
  
  // Badges de streak
  STREAK_STARTER: {
    id: 'streak_starter',
    name: 'Sur la Lancée',
    description: 'Atteignez un streak de 3 jours',
    icon: '🔥',
    requirement: { type: 'streak', value: 3 },
  },
  STREAK_KEEPER: {
    id: 'streak_keeper',
    name: 'Gardien du Streak',
    description: 'Atteignez un streak de 7 jours',
    icon: '🔥🔥',
    requirement: { type: 'streak', value: 7 },
  },
  STREAK_LEGEND: {
    id: 'streak_legend',
    name: 'Légende du Streak',
    description: 'Atteignez un streak de 30 jours',
    icon: '🏆',
    requirement: { type: 'streak', value: 30 },
  },
  
  // Badges sociaux
  SOCIAL_BUTTERFLY: {
    id: 'social_butterfly',
    name: 'Papillon Social',
    description: 'Ajoutez votre premier ami',
    icon: '🦋',
    requirement: { type: 'friends', value: 1 },
  },
  POPULAR: {
    id: 'popular',
    name: 'Populaire',
    description: 'Ayez 5 amis dans votre liste',
    icon: '🌟',
    requirement: { type: 'friends', value: 5 },
  },
  
  // Badges de classement
  WEEKLY_WINNER: {
    id: 'weekly_winner',
    name: 'Champion de la Semaine',
    description: 'Terminez premier du classement hebdomadaire',
    icon: '🥇',
    requirement: { type: 'rank', value: 1 },
  },
  PODIUM_FINISHER: {
    id: 'podium_finisher',
    name: 'Sur le Podium',
    description: 'Terminez dans le top 3 du classement',
    icon: '🏅',
    requirement: { type: 'rank', value: 3 },
  },
} as const;

export type BadgeId = keyof typeof BADGES;

export function checkBadgesUnlocked(
  stats: {
    totalSessions: number;
    totalFocusMinutes: number;
    currentStreak: number;
    friendsCount: number;
    weeklyRank?: number;
  },
  existingBadges: Badge[]
): Badge[] {
  const unlockedBadges: Badge[] = [];
  const existingIds = new Set(existingBadges.map((b) => b.id));

  for (const [_, badgeDef] of Object.entries(BADGES)) {
    if (existingIds.has(badgeDef.id)) continue;

    let shouldUnlock = false;

    switch (badgeDef.requirement.type) {
      case 'sessions':
        shouldUnlock = stats.totalSessions >= badgeDef.requirement.value;
        break;
      case 'minutes':
        shouldUnlock = stats.totalFocusMinutes >= badgeDef.requirement.value;
        break;
      case 'streak':
        shouldUnlock = stats.currentStreak >= badgeDef.requirement.value;
        break;
      case 'friends':
        shouldUnlock = stats.friendsCount >= badgeDef.requirement.value;
        break;
      case 'rank':
        shouldUnlock = stats.weeklyRank !== undefined && stats.weeklyRank <= badgeDef.requirement.value;
        break;
    }

    if (shouldUnlock) {
      unlockedBadges.push({
        id: badgeDef.id,
        name: badgeDef.name,
        description: badgeDef.description,
        icon: badgeDef.icon,
        unlockedAt: new Date(),
      });
    }
  }

  return unlockedBadges;
}

export function getBadgeIcon(badgeId: string): string {
  const badge = Object.values(BADGES).find((b) => b.id === badgeId);
  return badge?.icon || '🏆';
}
