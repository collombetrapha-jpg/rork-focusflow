import React, { useMemo } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '@/lib/themeContext';
import type { FocusSession, SessionCategory } from '@/mocks/sessionHistory';
import { CATEGORY_LABELS, CATEGORY_COLORS } from '@/mocks/sessionHistory';

interface CategoryBreakdownProps {
  sessions: FocusSession[];
}

export default function CategoryBreakdown({ sessions }: CategoryBreakdownProps) {
  const { colors } = useTheme();

  const data = useMemo(() => {
    const totals: Record<string, number> = {};
    let total = 0;
    sessions.forEach(s => { totals[s.category] = (totals[s.category] || 0) + s.duration; total += s.duration; });
    const entries = Object.entries(totals).sort(([, a], [, b]) => b - a).map(([cat, mins]) => ({
      category: cat as SessionCategory,
      minutes: mins,
      percentage: total > 0 ? Math.round((mins / total) * 100) : 0,
    }));
    return { entries, total };
  }, [sessions]);

  if (data.entries.length === 0) return null;

  return (
    <View style={styles.container}>
      <View style={styles.barContainer}>
        {data.entries.map((entry) => (
          <View key={entry.category} style={[styles.barSegment, { flex: entry.percentage, backgroundColor: CATEGORY_COLORS[entry.category] }]} />
        ))}
      </View>
      <View style={styles.legendGrid}>
        {data.entries.map((entry) => (
          <View key={entry.category} style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: CATEGORY_COLORS[entry.category] }]} />
            <View style={styles.legendInfo}>
              <Text style={[styles.legendLabel, { color: colors.text }]}>{CATEGORY_LABELS[entry.category]}</Text>
              <Text style={[styles.legendValue, { color: colors.textMuted }]}>{entry.minutes}m · {entry.percentage}%</Text>
            </View>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 16 },
  barContainer: { flexDirection: 'row', height: 12, borderRadius: 6, overflow: 'hidden', gap: 2 },
  barSegment: { borderRadius: 6, minWidth: 8 },
  legendGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 8, width: '45%' },
  legendDot: { width: 10, height: 10, borderRadius: 5 },
  legendInfo: { flex: 1 },
  legendLabel: { fontSize: 13, fontWeight: '500' as const },
  legendValue: { fontSize: 11, marginTop: 1 },
});
