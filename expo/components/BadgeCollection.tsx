import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { Lock } from 'lucide-react-native';
import { useTheme } from '@/lib/themeContext';
import type { Badge } from '@/types/social';
import { BADGES } from '@/lib/badges';

interface BadgeCollectionProps {
  unlockedBadges: Badge[];
}

export default function BadgeCollection({ unlockedBadges }: BadgeCollectionProps) {
  const { colors, isDark } = useTheme();
  const unlockedIds = new Set(unlockedBadges.map((b) => b.id));
  const allBadges = Object.values(BADGES);

  return (
    <View style={styles.container}>
      <Text style={[styles.title, { color: colors.text }]}>Collection de Badges</Text>
      <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
        {unlockedBadges.length} / {allBadges.length} débloqués
      </Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {allBadges.map((badge) => {
          const isUnlocked = unlockedIds.has(badge.id);
          const userBadge = unlockedBadges.find((b) => b.id === badge.id);
          return (
            <View key={badge.id} style={styles.badgeCard}>
              <View
                style={[
                  styles.badgeGradient,
                  {
                    backgroundColor: isUnlocked
                      ? (isDark ? 'rgba(255, 215, 0, 0.15)' : 'rgba(255, 215, 0, 0.12)')
                      : (isDark ? 'rgba(30, 45, 71, 0.3)' : 'rgba(0, 0, 0, 0.04)'),
                    borderColor: isUnlocked ? 'rgba(245, 158, 11, 0.5)' : colors.cardBorder,
                  },
                  isUnlocked && styles.unlockedBadge,
                ]}
              >
                <Text style={styles.badgeIcon}>{badge.icon}</Text>
                {!isUnlocked && (
                  <View style={[styles.lockedOverlay, { backgroundColor: isDark ? 'rgba(10, 22, 40, 0.7)' : 'rgba(255, 255, 255, 0.7)' }]}>
                    <Lock size={16} color={colors.textMuted} />
                  </View>
                )}
              </View>
              <Text style={[styles.badgeName, { color: isUnlocked ? colors.text : colors.textMuted }]} numberOfLines={2}>
                {badge.name}
              </Text>
              {isUnlocked && userBadge && (
                <Text style={[styles.unlockedDate, { color: colors.primary }]}>
                  {new Date(userBadge.unlockedAt).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}
                </Text>
              )}
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginTop: 8, marginBottom: 24 },
  title: { fontSize: 18, fontWeight: '600' as const, marginBottom: 4 },
  subtitle: { fontSize: 14, marginBottom: 16 },
  scrollContent: { gap: 12, paddingRight: 16 },
  badgeCard: { alignItems: 'center', width: 90 },
  badgeGradient: { width: 70, height: 70, borderRadius: 20, justifyContent: 'center', alignItems: 'center', borderWidth: 1 },
  unlockedBadge: { shadowColor: '#F59E0B', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 5 },
  badgeIcon: { fontSize: 32 },
  lockedOverlay: { ...StyleSheet.absoluteFillObject, borderRadius: 20, justifyContent: 'center', alignItems: 'center' },
  badgeName: { fontSize: 11, fontWeight: '500' as const, textAlign: 'center', marginTop: 8, height: 28 },
  unlockedDate: { fontSize: 10, marginTop: 2 },
});
