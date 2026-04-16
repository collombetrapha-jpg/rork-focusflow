import React, { useMemo } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '@/lib/themeContext';
import type { FocusSession } from '@/mocks/sessionHistory';

interface HeatmapChartProps {
  sessions: FocusSession[];
}

const DAY_LABELS = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];
const CELL_SIZE = 14;
const CELL_GAP = 3;
const WEEKS_TO_SHOW = 12;

export default function HeatmapChart({ sessions }: HeatmapChartProps) {
  const { colors, isDark } = useTheme();

  const getHeatColor = (minutes: number): string => {
    const base = isDark ? '45, 212, 191' : '13, 148, 136';
    if (minutes === 0) return isDark ? 'rgba(45, 212, 191, 0.06)' : 'rgba(13, 148, 136, 0.05)';
    if (minutes < 15) return `rgba(${base}, 0.2)`;
    if (minutes < 30) return `rgba(${base}, 0.4)`;
    if (minutes < 60) return `rgba(${base}, 0.65)`;
    return colors.primary;
  };

  const grid = useMemo(() => {
    const dailyMinutes: Record<string, number> = {};
    sessions.forEach(s => { dailyMinutes[s.date] = (dailyMinutes[s.date] || 0) + s.duration; });
    const today = new Date();
    const dayOfWeek = (today.getDay() + 6) % 7;
    const startDate = new Date(today);
    startDate.setDate(startDate.getDate() - (WEEKS_TO_SHOW * 7 - 1) - dayOfWeek);
    const weeks: { date: string; minutes: number }[][] = [];
    let currentWeek: { date: string; minutes: number }[] = [];
    const cursor = new Date(startDate);
    while (cursor <= today) {
      const dateStr = cursor.toISOString().split('T')[0];
      const dow = (cursor.getDay() + 6) % 7;
      if (dow === 0 && currentWeek.length > 0) { weeks.push(currentWeek); currentWeek = []; }
      currentWeek.push({ date: dateStr, minutes: dailyMinutes[dateStr] || 0 });
      cursor.setDate(cursor.getDate() + 1);
    }
    if (currentWeek.length > 0) weeks.push(currentWeek);
    return weeks;
  }, [sessions]);

  const monthLabels = useMemo(() => {
    const labels: { text: string; index: number }[] = [];
    let lastMonth = -1;
    grid.forEach((week, weekIndex) => {
      if (week.length > 0) {
        const d = new Date(week[0].date);
        const month = d.getMonth();
        if (month !== lastMonth) { labels.push({ text: d.toLocaleDateString('fr-FR', { month: 'short' }), index: weekIndex }); lastMonth = month; }
      }
    });
    return labels;
  }, [grid]);

  return (
    <View style={styles.container}>
      <View style={styles.monthRow}>
        <View style={styles.dayLabelSpacer} />
        {monthLabels.map((label, i) => (
          <Text key={i} style={[styles.monthLabel, { left: label.index * (CELL_SIZE + CELL_GAP), color: colors.textMuted }]}>{label.text}</Text>
        ))}
      </View>
      <View style={styles.gridRow}>
        <View style={styles.dayLabels}>
          {DAY_LABELS.map((label, i) => (
            <Text key={i} style={[styles.dayLabel, { color: colors.textMuted }]}>{i % 2 === 0 ? label : ''}</Text>
          ))}
        </View>
        <View style={styles.grid}>
          {grid.map((week, weekIndex) => (
            <View key={weekIndex} style={styles.weekColumn}>
              {week.map((day, dayIndex) => (
                <View key={dayIndex} style={[styles.cell, { backgroundColor: getHeatColor(day.minutes) }]} />
              ))}
            </View>
          ))}
        </View>
      </View>
      <View style={styles.legend}>
        <Text style={[styles.legendText, { color: colors.textMuted }]}>Moins</Text>
        {[0, 10, 25, 45, 70].map((val, i) => (
          <View key={i} style={[styles.legendCell, { backgroundColor: getHeatColor(val) }]} />
        ))}
        <Text style={[styles.legendText, { color: colors.textMuted }]}>Plus</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { paddingVertical: 8 },
  monthRow: { flexDirection: 'row', marginBottom: 4, height: 16, position: 'relative' },
  dayLabelSpacer: { width: 20 },
  monthLabel: { position: 'absolute', top: 0, fontSize: 10, textTransform: 'capitalize' },
  gridRow: { flexDirection: 'row' },
  dayLabels: { width: 20, justifyContent: 'space-between' },
  dayLabel: { fontSize: 9, height: CELL_SIZE, lineHeight: CELL_SIZE },
  grid: { flexDirection: 'row', gap: CELL_GAP },
  weekColumn: { gap: CELL_GAP },
  cell: { width: CELL_SIZE, height: CELL_SIZE, borderRadius: 3 },
  legend: { flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', gap: 4, marginTop: 10 },
  legendText: { fontSize: 10 },
  legendCell: { width: 12, height: 12, borderRadius: 2 },
});
