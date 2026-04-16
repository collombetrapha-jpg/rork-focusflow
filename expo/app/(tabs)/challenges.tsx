import React, { useState, useCallback } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  Animated,
} from 'react-native';
import { Flame, Users, Clock, ChevronRight, Check, Sparkles } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import * as Haptics from 'expo-haptics';
import { useTheme } from '@/lib/themeContext';
import { useApp } from '@/lib/appContext';
import { MOCK_CHALLENGES, type Challenge } from '@/mocks/challenges';

function ChallengeCard({
  challenge,
  onJoin,
  isJoined,
}: {
  challenge: Challenge;
  onJoin: (id: string) => void;
  isJoined: boolean;
}) {
  const { colors, isDark } = useTheme();

  const categoryColors: Record<string, string> = {
    productivity: colors.primary,
    wellness: '#818CF8',
    routine: colors.accent,
    mindfulness: '#F472B6',
  };
  const catColor = categoryColors[challenge.category] || colors.primary;

  return (
    <View style={[styles.challengeCard, { backgroundColor: colors.surface, borderColor: colors.cardBorder }]}>
      {challenge.isLive && (
        <View style={[styles.liveBadge, { backgroundColor: isDark ? 'rgba(34, 197, 94, 0.15)' : 'rgba(34, 197, 94, 0.1)' }]}>
          <View style={styles.liveDot} />
          <Text style={[styles.liveText, { color: colors.success }]}>Défi en temps réel {challenge.duration}</Text>
        </View>
      )}
      {!challenge.isLive && (
        <Text style={[styles.durationLabel, { color: colors.textMuted }]}>{challenge.duration}</Text>
      )}

      <View style={styles.challengeHeader}>
        <View style={styles.challengeInfo}>
          <Text style={[styles.challengeTitle, { color: colors.text }]}>{challenge.title}</Text>
          <Text style={[styles.challengeDesc, { color: colors.textSecondary }]} numberOfLines={2}>
            {challenge.description}
          </Text>
        </View>
        <View style={[styles.emojiContainer, { backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.04)' }]}>
          <Text style={styles.emoji}>{challenge.emoji}</Text>
        </View>
      </View>

      {isJoined ? (
        <View style={[styles.joinedButton, { backgroundColor: isDark ? 'rgba(34, 197, 94, 0.15)' : 'rgba(34, 197, 94, 0.1)' }]}>
          <Check size={16} color={colors.success} />
          <Text style={[styles.joinedText, { color: colors.success }]}>Inscrit</Text>
        </View>
      ) : (
        <TouchableOpacity
          style={[styles.joinButton, { backgroundColor: catColor }]}
          onPress={() => onJoin(challenge.id)}
          activeOpacity={0.8}
        >
          <Text style={styles.joinButtonText}>Participer</Text>
        </TouchableOpacity>
      )}

      <View style={styles.challengeFooter}>
        {challenge.isLive && (
          <View style={[styles.footerTag, { backgroundColor: isDark ? 'rgba(34, 197, 94, 0.12)' : 'rgba(34, 197, 94, 0.08)' }]}>
            <Text style={[styles.footerTagText, { color: colors.success }]}>Ouvert</Text>
          </View>
        )}
        <View style={[styles.footerTag, { backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.04)' }]}>
          <Users size={12} color={colors.textMuted} />
          <Text style={[styles.footerTagText, { color: colors.textMuted }]}>
            {challenge.participants.toLocaleString()} inscrit(e)s
          </Text>
        </View>
        {challenge.isLive && challenge.countdown && (
          <View style={[styles.footerTag, { backgroundColor: isDark ? 'rgba(239, 68, 68, 0.12)' : 'rgba(239, 68, 68, 0.08)' }]}>
            <Clock size={12} color={colors.error} />
            <Text style={[styles.footerTagText, { color: colors.error }]}>{challenge.countdown}</Text>
          </View>
        )}
      </View>
    </View>
  );
}

export default function ChallengesScreen() {
  const insets = useSafeAreaInsets();
  const { colors, isDark } = useTheme();
  const { joinedChallenges, joinChallenge } = useApp();

  const liveChallenges = MOCK_CHALLENGES.filter(c => c.isLive);
  const standardChallenges = MOCK_CHALLENGES.filter(c => !c.isLive);

  const handleJoin = useCallback((id: string) => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    joinChallenge(id);
  }, [joinChallenge]);

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingTop: insets.top }]}>
      <StatusBar style={colors.statusBar} />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={[styles.headerTitle, { color: colors.text }]}>Défis</Text>
          <Text style={[styles.headerSubtitle, { color: colors.textSecondary }]}>
            Rejoignez des défis pour rester motivé
          </Text>
        </View>

        {liveChallenges.length > 0 && (
          <>
            <View style={styles.sectionHeader}>
              <Flame size={16} color={colors.success} />
              <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>Défis en temps réel</Text>
            </View>
            {liveChallenges.map((challenge) => (
              <ChallengeCard
                key={challenge.id}
                challenge={challenge}
                onJoin={handleJoin}
                isJoined={joinedChallenges.includes(challenge.id)}
              />
            ))}
          </>
        )}

        <View style={styles.sectionHeader}>
          <Sparkles size={16} color={colors.primary} />
          <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>Défis standard</Text>
        </View>
        {standardChallenges.map((challenge) => (
          <ChallengeCard
            key={challenge.id}
            challenge={challenge}
            onJoin={handleJoin}
            isJoined={joinedChallenges.includes(challenge.id)}
          />
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 120,
  },
  header: {
    marginTop: 20,
    marginBottom: 24,
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: '700' as const,
    letterSpacing: -0.5,
  },
  headerSubtitle: {
    fontSize: 15,
    marginTop: 4,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 14,
    marginTop: 8,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '600' as const,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  challengeCard: {
    borderRadius: 20,
    padding: 18,
    marginBottom: 14,
    borderWidth: 1,
  },
  liveBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    marginBottom: 12,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#22C55E',
  },
  liveText: {
    fontSize: 12,
    fontWeight: '600' as const,
  },
  durationLabel: {
    fontSize: 12,
    fontWeight: '500' as const,
    marginBottom: 8,
  },
  challengeHeader: {
    flexDirection: 'row',
    gap: 14,
    marginBottom: 14,
  },
  challengeInfo: {
    flex: 1,
  },
  challengeTitle: {
    fontSize: 18,
    fontWeight: '700' as const,
    marginBottom: 4,
  },
  challengeDesc: {
    fontSize: 13,
    lineHeight: 18,
  },
  emojiContainer: {
    width: 56,
    height: 56,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emoji: {
    fontSize: 28,
  },
  joinButton: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 10,
    alignSelf: 'flex-start',
    marginBottom: 14,
  },
  joinButtonText: {
    fontSize: 14,
    fontWeight: '700' as const,
    color: '#000000',
  },
  joinedButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 10,
    alignSelf: 'flex-start',
    marginBottom: 14,
  },
  joinedText: {
    fontSize: 14,
    fontWeight: '700' as const,
  },
  challengeFooter: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  footerTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  footerTagText: {
    fontSize: 11,
    fontWeight: '600' as const,
  },
});
