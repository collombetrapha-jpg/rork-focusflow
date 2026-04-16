import React, { useMemo } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '@/lib/themeContext';
import type { FocusSession } from '@/mocks/sessionHistory';

interface FocusCurveProps {
  sessions: FocusSession[];
  days: number;
}

const CHART_HEIGHT = 120;

export default function FocusCurve({ sessions, days }: FocusCurveProps) {
  const { colors, isDark } = useTheme();

  const data = useMemo(() => {
    const dailyTotals: { date: string; label: string; minutes: number }[] = [];
    const today = new Date();
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const dayLabel = d.toLocaleDateString('fr-FR', { weekday: 'short' }).charAt(0).toUpperCase();
      const total = sessions.filter(s => s.date === dateStr).reduce((sum, s) => sum + s.duration, 0);
      dailyTotals.push({ date: dateStr, label: dayLabel, minutes: total });
    }
    return dailyTotals;
  }, [sessions, days]);

  const maxMinutes = useMemo(() => Math.max(...data.map(d => d.minutes), 30), [data]);

  return (
    <View style={styles.container}>
      <View style={styles.yAxis}>
        <Text style={[styles.yLabel, { color: colors.textMuted }]}>{maxMinutes}m</Text>
        <Text style={[styles.yLabel, { color: colors.textMuted }]}>{Math.round(maxMinutes / 2)}m</Text>
        <Text style={[styles.yLabel, { color: colors.textMuted }]}>0</Text>
      </View>
      <View style={styles.chartArea}>
        <View style={styles.gridLines}>
          <View style={[styles.gridLine, { backgroundColor: isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.05)' }]} />
          <View style={[styles.gridLine, { backgroundColor: isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.05)' }]} />
          <View style={[styles.gridLine, { backgroundColor: isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.05)' }]} />
        </View>
        <View style={styles.barsRow}>
          {data.map((d, i) => {
            const height = maxMinutes > 0 ? (d.minutes / maxMinutes) * CHART_HEIGHT : 0;
            const isToday = i === data.length - 1;
            return (
              <View key={d.date} style={styles.barWrapper}>
                <View style={styles.barColumn}>
                  {d.minutes > 0 && <Text style={[styles.barValue, { color: colors.textMuted }]}>{d.minutes}</Text>}
                  <View style={[styles.barTrack, { height: CHART_HEIGHT }]}>
                    <View style={[styles.barFill, { height: Math.max(height, d.minutes > 0 ? 4 : 0), backgroundColor: isToday ? colors.primary : (isDark ? 'rgba(45, 212, 191, 0.5)' : 'rgba(13, 148, 136, 0.4)') }]} />
                  </View>
                </View>
                <Text style={[styles.xLabel, { color: colors.textMuted }, isToday && { color: colors.primary, fontWeight: '600' as const }]}>{d.label}</Text>
              </View>
            );
          })}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flexDirection: 'row', paddingTop: 8 },
  yAxis: { width: 32, justifyContent: 'space-between', height: CHART_HEIGHT, marginRight: 4 },
  yLabel: { fontSize: 9, textAlign: 'right' },
  chartArea: { flex: 1 },
  gridLines: { position: 'absolute', top: 0, left: 0, right: 0, height: CHART_HEIGHT, justifyContent: 'space-between' },
  gridLine: { height: 1 },
  barsRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' },
  barWrapper: { flex: 1, alignItems: 'center' },
  barColumn: { alignItems: 'center' },
  barValue: { fontSize: 9, marginBottom: 3 },
  barTrack: { width: 18, justifyContent: 'flex-end', borderRadius: 4 },
  barFill: { width: '100%', borderRadius: 4 },
  xLabel: { fontSize: 10, marginTop: 6 },
});
