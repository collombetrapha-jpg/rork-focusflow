import React, { useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  ActivityIndicator,
} from 'react-native';
import { Trophy, TrendingUp, TrendingDown, Minus, Crown, Medal, Award } from 'lucide-react-native';
import { Colors } from '@/constants/colors';
import { useSocial } from '@/lib/social/SocialContext';
import { getCurrentWeekId, getNextMondayMidnight } from '@/types/social';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';

const RANK_COLORS = ['#FFD700', '#C0C0C0', '#CD7F32'];

function formatMinutes(minutes: number): string {
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
}

function getRankIcon(rank: number) {
  if (rank === 1) return <Crown size={20} color={RANK_COLORS[0]} />;
  if (rank === 2) return <Medal size={20} color={RANK_COLORS[1]} />;
  if (rank === 3) return <Award size={20} color={RANK_COLORS[2]} />;
  return null;
}

function getTrendIcon(trend: 'up' | 'down' | 'stable') {
  switch (trend) {
    case 'up': return <TrendingUp size={16} color={Colors.dark.success} />;
    case 'down': return <TrendingDown size={16} color={Colors.dark.error} />;
    default: return <Minus size={16} color={Colors.dark.textMuted} />;
  }
}

function LeaderboardEntryItem({
  entry,
  isCurrentUser,
}: {
  entry: {
    userId: string;
    username: string;
    displayName: string;
    avatar?: string;
    weeklyFocusMinutes: number;
    rank: number;
    trend: 'up' | 'down' | 'stable';
    sessionsCount: number;
  };
  isCurrentUser: boolean;
}) {
  const isTop3 = entry.rank <= 3;

  return (
    <View style={[styles.entryContainer, isCurrentUser && styles.currentUserEntry]}>
      <View style={styles.entryGradient}>
        <View style={styles.entryContent}>
          <View style={styles.rankContainer}>
            {getRankIcon(entry.rank) || (
              <Text style={[styles.rankText, isTop3 && styles.topRankText]}>#{entry.rank}</Text>
            )}
          </View>

          <View style={styles.avatarContainer}>
            {entry.avatar ? (
              <Image source={{ uri: entry.avatar }} style={styles.avatar} />
            ) : (
              <View style={styles.avatarPlaceholder}>
                <Text style={styles.avatarPlaceholderText}>
                  {entry.displayName.charAt(0).toUpperCase()}
                </Text>
              </View>
            )}
            {isTop3 && (
              <View style={[styles.rankBadge, { backgroundColor: RANK_COLORS[entry.rank - 1] }]}>
                <Text style={styles.rankBadgeText}>{entry.rank}</Text>
              </View>
            )}
          </View>

          <View style={styles.userInfo}>
            <Text style={styles.displayName} numberOfLines={1}>
              {entry.displayName}
              {isCurrentUser && <Text style={styles.youLabel}> (Vous)</Text>}
            </Text>
            <Text style={styles.username}>@{entry.username}</Text>
            <Text style={styles.sessionsText}>
              {entry.sessionsCount} session{entry.sessionsCount > 1 ? 's' : ''}
            </Text>
          </View>

          <View style={styles.statsContainer}>
            {getTrendIcon(entry.trend)}
            <Text style={styles.minutesText}>{formatMinutes(entry.weeklyFocusMinutes)}</Text>
          </View>
        </View>

        <View style={styles.progressBarContainer}>
          <View
            style={[
              styles.progressBar,
              {
                width: `${Math.min((entry.weeklyFocusMinutes / 600) * 100, 100)}%`,
                backgroundColor: isTop3 ? RANK_COLORS[entry.rank - 1] : Colors.dark.primary,
              },
            ]}
          />
        </View>
      </View>
    </View>
  );
}

function PodiumEntry({
  entry,
  position,
  isCurrentUser,
}: {
  entry: {
    userId: string;
    displayName: string;
    avatar?: string;
    weeklyFocusMinutes: number;
  } | null;
  position: number;
  isCurrentUser: boolean;
}) {
  if (!entry) return null;

  const heights = [120, 100, 80];
  const positions_ = [2, 1, 3];
  const actualPosition = positions_.indexOf(position);

  return (
    <View style={[styles.podiumItem, { height: heights[actualPosition] }]}>
      <View style={styles.podiumAvatarContainer}>
        {entry.avatar ? (
          <Image source={{ uri: entry.avatar }} style={styles.podiumAvatar} />
        ) : (
          <View style={styles.podiumAvatarPlaceholder}>
            <Text style={styles.podiumAvatarText}>
              {entry.displayName.charAt(0).toUpperCase()}
            </Text>
          </View>
        )}
        <View style={[styles.podiumBadge, { backgroundColor: RANK_COLORS[position - 1] }]}>
          <Text style={styles.podiumBadgeText}>{position}</Text>
        </View>
      </View>
      <Text style={styles.podiumName} numberOfLines={1}>
        {entry.displayName}
        {isCurrentUser && <Text style={styles.youLabel}> (Vous)</Text>}
      </Text>
      <Text style={styles.podiumMinutes}>{formatMinutes(entry.weeklyFocusMinutes)}</Text>
      <View
        style={[
          styles.podiumBar,
          {
            height: heights[actualPosition] * 0.6,
            backgroundColor: RANK_COLORS[position - 1],
            opacity: 0.2,
          },
        ]}
      />
    </View>
  );
}

export default function LeaderboardScreen() {
  const insets = useSafeAreaInsets();
  const { currentUser, leaderboard, isLoadingLeaderboard, currentUserId } = useSocial();

  const currentWeek = getCurrentWeekId();
  const nextReset = getNextMondayMidnight();
  const daysUntilReset = Math.ceil((nextReset.getTime() - Date.now()) / (1000 * 60 * 60 * 24));

  const { top3, others, currentUserRank } = useMemo(() => {
    const top = leaderboard.slice(0, 3);
    const rest = leaderboard.slice(3);
    const userEntry = leaderboard.find((e) => e.userId === currentUserId);
    return { top3: top, others: rest, currentUserRank: userEntry };
  }, [leaderboard, currentUserId]);

  if (isLoadingLeaderboard) {
    return (
      <View style={styles.loadingContainer}>
        <StatusBar style="light" />
        <ActivityIndicator size="large" color={Colors.dark.primary} />
      </View>
    );
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <StatusBar style="light" />

      <View style={styles.headerSection}>
        <View style={styles.headerTitleContainer}>
          <Trophy size={28} color={Colors.dark.primary} />
          <Text style={styles.headerTitle}>Classement</Text>
        </View>
        <Text style={styles.headerSubtitle}>Semaine {currentWeek}</Text>
        <Text style={styles.resetText}>
          Réinitialisation dans {daysUntilReset} jour{daysUntilReset > 1 ? 's' : ''}
        </Text>
      </View>

      {top3.length > 0 && (
        <View style={styles.podiumContainer}>
          <PodiumEntry
            entry={top3[1] || null}
            position={2}
            isCurrentUser={top3[1]?.userId === currentUserId}
          />
          <PodiumEntry
            entry={top3[0] || null}
            position={1}
            isCurrentUser={top3[0]?.userId === currentUserId}
          />
          <PodiumEntry
            entry={top3[2] || null}
            position={3}
            isCurrentUser={top3[2]?.userId === currentUserId}
          />
        </View>
      )}

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {others.map((entry) => (
          <LeaderboardEntryItem
            key={entry.userId}
            entry={entry}
            isCurrentUser={entry.userId === currentUserId}
          />
        ))}

        {others.length === 0 && top3.length === 0 && (
          <View style={styles.emptyContainer}>
            <Trophy size={48} color={Colors.dark.textMuted} />
            <Text style={styles.emptyTitle}>Aucun participant</Text>
            <Text style={styles.emptyText}>
              Soyez le premier à accumuler des minutes de focus cette semaine !
            </Text>
          </View>
        )}
      </ScrollView>

      {currentUser && currentUserRank && (
        <View style={[styles.currentUserContainer, { paddingBottom: 100 + insets.bottom }]}>
          <View style={styles.currentUserGradient}>
            <View style={styles.currentUserRow}>
              <Text style={styles.currentUserRank}>#{currentUserRank.rank}</Text>
              <View style={styles.currentUserInfo}>
                <Text style={styles.currentUserName}>Votre position</Text>
                <Text style={styles.currentUserStats}>
                  {formatMinutes(currentUser.stats.weeklyFocusMinutes)} cette semaine
                </Text>
              </View>
              <Text style={styles.currentUserTotal}>
                {formatMinutes(currentUser.stats.totalFocusMinutes)} total
              </Text>
            </View>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#050B14',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#050B14',
  },
  headerSection: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 20,
    alignItems: 'center',
  },
  headerTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700' as const,
    color: Colors.dark.text,
  },
  headerSubtitle: {
    fontSize: 14,
    color: Colors.dark.textSecondary,
    marginTop: 4,
  },
  resetText: {
    fontSize: 12,
    color: Colors.dark.textMuted,
    marginTop: 4,
  },
  podiumContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'flex-end',
    paddingHorizontal: 20,
    paddingBottom: 20,
    gap: 20,
  },
  podiumItem: {
    alignItems: 'center',
    width: 100,
  },
  podiumAvatarContainer: {
    position: 'relative',
    marginBottom: 8,
  },
  podiumAvatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    borderWidth: 3,
    borderColor: Colors.dark.cardBorder,
  },
  podiumAvatarPlaceholder: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: Colors.dark.surfaceLight,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: Colors.dark.cardBorder,
  },
  podiumAvatarText: {
    fontSize: 24,
    fontWeight: '700' as const,
    color: Colors.dark.primary,
  },
  podiumBadge: {
    position: 'absolute',
    bottom: -5,
    right: -5,
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#000000',
  },
  podiumBadgeText: {
    fontSize: 12,
    fontWeight: '700' as const,
    color: '#000000',
  },
  podiumName: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: Colors.dark.text,
    textAlign: 'center',
  },
  podiumMinutes: {
    fontSize: 12,
    color: Colors.dark.primary,
    fontWeight: '600' as const,
    marginTop: 2,
  },
  podiumBar: {
    position: 'absolute',
    bottom: 0,
    width: 60,
    borderRadius: 8,
    zIndex: -1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingBottom: 180,
  },
  entryContainer: {
    marginBottom: 8,
    borderRadius: 16,
    overflow: 'hidden',
  },
  currentUserEntry: {
    borderWidth: 1,
    borderColor: Colors.dark.primary,
  },
  entryGradient: {
    padding: 16,
    backgroundColor: Colors.dark.surface,
    borderRadius: 16,
  },
  entryContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  rankContainer: {
    width: 32,
    alignItems: 'center',
  },
  rankText: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: Colors.dark.textMuted,
  },
  topRankText: {
    color: Colors.dark.primary,
    fontWeight: '700' as const,
  },
  avatarContainer: {
    position: 'relative',
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
  },
  avatarPlaceholder: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.dark.surfaceLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarPlaceholderText: {
    fontSize: 18,
    fontWeight: '700' as const,
    color: Colors.dark.primary,
  },
  rankBadge: {
    position: 'absolute',
    bottom: -4,
    right: -4,
    width: 20,
    height: 20,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#000000',
  },
  rankBadgeText: {
    fontSize: 10,
    fontWeight: '700' as const,
    color: '#000000',
  },
  userInfo: {
    flex: 1,
  },
  displayName: {
    fontSize: 15,
    fontWeight: '600' as const,
    color: Colors.dark.text,
  },
  youLabel: {
    color: Colors.dark.primary,
    fontWeight: '700' as const,
  },
  username: {
    fontSize: 12,
    color: Colors.dark.textMuted,
  },
  sessionsText: {
    fontSize: 11,
    color: Colors.dark.textSecondary,
    marginTop: 2,
  },
  statsContainer: {
    alignItems: 'flex-end',
    gap: 4,
  },
  minutesText: {
    fontSize: 16,
    fontWeight: '700' as const,
    color: Colors.dark.primary,
  },
  progressBarContainer: {
    height: 3,
    backgroundColor: Colors.dark.surfaceLight,
    borderRadius: 2,
    marginTop: 12,
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    borderRadius: 2,
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600' as const,
    color: Colors.dark.text,
    marginTop: 16,
  },
  emptyText: {
    fontSize: 14,
    color: Colors.dark.textSecondary,
    textAlign: 'center',
    marginTop: 8,
    paddingHorizontal: 40,
  },
  currentUserContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 16,
    paddingTop: 10,
  },
  currentUserGradient: {
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.dark.glassBorder,
    backgroundColor: Colors.dark.surface,
  },
  currentUserRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  currentUserRank: {
    fontSize: 20,
    fontWeight: '700' as const,
    color: Colors.dark.primary,
    width: 40,
  },
  currentUserInfo: {
    flex: 1,
  },
  currentUserName: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: Colors.dark.text,
  },
  currentUserStats: {
    fontSize: 12,
    color: Colors.dark.textSecondary,
  },
  currentUserTotal: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: Colors.dark.primary,
  },
});
