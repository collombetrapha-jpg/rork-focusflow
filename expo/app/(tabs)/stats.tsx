import React, { useMemo, useState, useCallback } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  Alert,
} from 'react-native';
import {
  Flame,
  Target,
  Clock,
  TrendingUp,
  Calendar,
  Shield,
  CheckCircle2,
  Activity,
  Smartphone,
  CalendarDays,
  Link,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import * as Haptics from 'expo-haptics';
import { useTheme } from '@/lib/themeContext';
import { useSocial } from '@/lib/social/SocialContext';
import { useApp } from '@/lib/appContext';
import IntelligenceHub from '@/components/IntelligenceHub';
import HeatmapChart from '@/components/HeatmapChart';
import FocusCurve from '@/components/FocusCurve';
import CategoryBreakdown from '@/components/CategoryBreakdown';
import type { FocusSession } from '@/mocks/sessionHistory';
import { CATEGORY_COLORS } from '@/mocks/sessionHistory';

const { width } = Dimensions.get('window');

type Period = 'day' | 'week' | 'month';

const PERIOD_LABELS: Record<Period, string> = { day: 'Jour', week: 'Semaine', month: 'Mois' };

function filterSessionsByPeriod(sessions: FocusSession[], period: Period): FocusSession[] {
  const now = new Date();
  const today = now.toISOString().split('T')[0];
  switch (period) {
    case 'day': return sessions.filter(s => s.date === today);
    case 'week': { const d = new Date(now); d.setDate(d.getDate() - 7); return sessions.filter(s => s.date >= d.toISOString().split('T')[0]); }
    case 'month': { const d = new Date(now); d.setDate(d.getDate() - 30); return sessions.filter(s => s.date >= d.toISOString().split('T')[0]); }
  }
}

function KPITile({ icon, value, label, color, iconBg, colors }: { icon: React.ReactNode; value: string; label: string; color: string; iconBg: string; colors: ReturnType<typeof useTheme>['colors'] }) {
  return (
    <View style={[styles.kpiTile, { backgroundColor: colors.surface, borderColor: colors.cardBorder }]}>
      <View style={[styles.kpiIcon, { backgroundColor: iconBg }]}>{icon}</View>
      <Text style={[styles.kpiValue, { color }]}>{value}</Text>
      <Text style={[styles.kpiLabel, { color: colors.textMuted }]}>{label}</Text>
    </View>
  );
}

export default function StatsScreen() {
  const insets = useSafeAreaInsets();
  const { colors, isDark } = useTheme();
  const { currentUser } = useSocial();
  const { sessions, strictModeEnabled, screenTimeSync, toggleScreenTimeSync, calendarSync, toggleCalendarSync } = useApp();
  const [period, setPeriod] = useState<Period>('week');

  const filteredSessions = useMemo(() => filterSessionsByPeriod(sessions, period), [sessions, period]);

  const kpis = useMemo(() => {
    const totalMinutes = filteredSessions.reduce((s, ss) => s + ss.duration, 0);
    const completedSessions = filteredSessions.filter(s => s.completed).length;
    const totalSessions = filteredSessions.length;
    const successRate = totalSessions > 0 ? Math.round((completedSessions / totalSessions) * 100) : 0;
    const willpowerScore = strictModeEnabled ? Math.min(100, Math.round(successRate * 1.2)) : successRate;
    return { totalMinutes, completedSessions, totalSessions, successRate, willpowerScore };
  }, [filteredSessions, strictModeEnabled]);

  const todaySessions = useMemo(() => filterSessionsByPeriod(sessions, 'day').sort((a, b) => a.startHour - b.startHour), [sessions]);
  const streak = currentUser?.stats.currentStreak ?? 0;

  const handleScreenTimeSync = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const newValue = !screenTimeSync;
    toggleScreenTimeSync(newValue);
    if (newValue) {
      Alert.alert('Temps d\'écran synchronisé', 'L\'IA Coach utilisera ces données pour des conseils personnalisés.');
    }
  }, [screenTimeSync, toggleScreenTimeSync]);

  const handleCalendarSync = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const newValue = !calendarSync;
    toggleCalendarSync(newValue);
    if (newValue) {
      Alert.alert('Calendrier connecté', 'L\'IA Coach optimisera vos sessions en fonction de votre agenda.');
    }
  }, [calendarSync, toggleCalendarSync]);

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingTop: insets.top }]}>
      <StatusBar style={colors.statusBar} />
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={[styles.headerTitle, { color: colors.text }]}>Statistiques</Text>
          <Text style={[styles.headerSubtitle, { color: colors.textSecondary }]}>Analytics & Intelligence IA</Text>
        </View>

        <View style={[styles.periodSelector, { backgroundColor: colors.surface, borderColor: colors.cardBorder }]}>
          {(['day', 'week', 'month'] as Period[]).map((p) => (
            <TouchableOpacity key={p} style={[styles.periodTab, period === p && { backgroundColor: colors.primary }]} onPress={() => setPeriod(p)}>
              <Text style={[styles.periodTabText, { color: period === p ? '#000000' : colors.textMuted }]}>{PERIOD_LABELS[p]}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.kpiGrid}>
          <KPITile icon={<Clock size={18} color={colors.primary} />} value={`${kpis.totalMinutes}m`} label="Focus Total" color={colors.primary} iconBg={isDark ? 'rgba(45, 212, 191, 0.12)' : 'rgba(13, 148, 136, 0.1)'} colors={colors} />
          <KPITile icon={<Target size={18} color={colors.accent} />} value={`${kpis.completedSessions}`} label="Sessions" color={colors.accent} iconBg={isDark ? 'rgba(245, 158, 11, 0.12)' : 'rgba(217, 119, 6, 0.1)'} colors={colors} />
          <KPITile icon={<Activity size={18} color="#818CF8" />} value={`${kpis.willpowerScore}`} label="Volonté" color="#818CF8" iconBg="rgba(129, 140, 248, 0.12)" colors={colors} />
          <KPITile icon={<TrendingUp size={18} color={colors.success} />} value={`${kpis.successRate}%`} label="Taux Succès" color={colors.success} iconBg={isDark ? 'rgba(34, 197, 94, 0.12)' : 'rgba(22, 163, 74, 0.1)'} colors={colors} />
        </View>

        <View style={[styles.streakBanner, { backgroundColor: isDark ? 'rgba(245, 158, 11, 0.08)' : 'rgba(217, 119, 6, 0.06)', borderColor: isDark ? 'rgba(245, 158, 11, 0.15)' : 'rgba(217, 119, 6, 0.12)' }]}>
          <Flame size={24} color={colors.accent} />
          <View style={styles.streakInfo}>
            <Text style={[styles.streakValue, { color: colors.accent }]}>{streak} jours de suite</Text>
            <Text style={[styles.streakSub, { color: colors.textSecondary }]}>{streak >= 7 ? 'Impressionnant ! Continuez !' : 'Visez 7 jours pour un badge !'}</Text>
          </View>
        </View>

        <View style={[styles.syncCard, { backgroundColor: colors.surface, borderColor: colors.cardBorder }]}>
          <View style={styles.syncHeader}>
            <Link size={18} color={colors.primary} />
            <Text style={[styles.syncTitle, { color: colors.text }]}>Connexions Apple</Text>
          </View>
          <TouchableOpacity style={[styles.syncButton, { backgroundColor: screenTimeSync ? (isDark ? 'rgba(34, 197, 94, 0.1)' : 'rgba(22, 163, 74, 0.08)') : (isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.03)') }]} onPress={handleScreenTimeSync}>
            <Smartphone size={18} color={screenTimeSync ? colors.success : colors.textMuted} />
            <View style={styles.syncButtonContent}>
              <Text style={[styles.syncButtonTitle, { color: colors.text }]}>Synchroniser Temps d'écran</Text>
              <Text style={[styles.syncButtonSub, { color: colors.textMuted }]}>{screenTimeSync ? 'Connecté - Ton temps d\'écran a baissé de 15%, bien joué !' : 'Analyse IA de vos habitudes numériques'}</Text>
            </View>
            <View style={[styles.syncDot, { backgroundColor: screenTimeSync ? colors.success : colors.textMuted }]} />
          </TouchableOpacity>
          <TouchableOpacity style={[styles.syncButton, { backgroundColor: calendarSync ? (isDark ? 'rgba(34, 197, 94, 0.1)' : 'rgba(22, 163, 74, 0.08)') : (isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.03)') }]} onPress={handleCalendarSync}>
            <CalendarDays size={18} color={calendarSync ? colors.success : colors.textMuted} />
            <View style={styles.syncButtonContent}>
              <Text style={[styles.syncButtonTitle, { color: colors.text }]}>Connecter Calendrier Apple</Text>
              <Text style={[styles.syncButtonSub, { color: colors.textMuted }]}>{calendarSync ? 'Connecté - Créneaux de focus optimisés' : 'Optimisez vos sessions selon votre agenda'}</Text>
            </View>
            <View style={[styles.syncDot, { backgroundColor: calendarSync ? colors.success : colors.textMuted }]} />
          </TouchableOpacity>
        </View>

        <IntelligenceHub sessions={sessions} screenTimeSync={screenTimeSync} calendarSync={calendarSync} />
        <View style={styles.sectionSpacing} />

        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.cardBorder }]}>
          <View style={styles.cardHeader}>
            <Calendar size={18} color={colors.primary} />
            <Text style={[styles.cardTitle, { color: colors.text }]}>Courbe de Focus</Text>
            <Text style={[styles.cardValue, { color: colors.primary }]}>{period === 'day' ? 'Aujourd\'hui' : period === 'week' ? '7 jours' : '30 jours'}</Text>
          </View>
          <FocusCurve sessions={sessions} days={period === 'day' ? 1 : period === 'week' ? 7 : 30} />
        </View>

        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.cardBorder }]}>
          <View style={styles.cardHeader}>
            <View style={styles.heatmapIcon}>
              <View style={styles.miniGrid}>
                {[0, 1, 2, 3].map(i => (
                  <View key={i} style={[styles.miniCell, { opacity: 0.3 + i * 0.2, backgroundColor: colors.primary }]} />
                ))}
              </View>
            </View>
            <Text style={[styles.cardTitle, { color: colors.text }]}>Heatmap Mensuelle</Text>
          </View>
          <HeatmapChart sessions={sessions} />
        </View>

        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.cardBorder }]}>
          <View style={styles.cardHeader}>
            <View style={styles.donutIconWrap}>
              <View style={[styles.donutSegment, { backgroundColor: CATEGORY_COLORS.work }]} />
              <View style={[styles.donutSegment, { backgroundColor: CATEGORY_COLORS.study }]} />
              <View style={[styles.donutSegment, { backgroundColor: CATEGORY_COLORS.creative }]} />
            </View>
            <Text style={[styles.cardTitle, { color: colors.text }]}>Répartition par Catégorie</Text>
          </View>
          <CategoryBreakdown sessions={filteredSessions} />
        </View>

        {todaySessions.length > 0 && (
          <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.cardBorder }]}>
            <View style={styles.cardHeader}>
              <Clock size={18} color={colors.primary} />
              <Text style={[styles.cardTitle, { color: colors.text }]}>Journal du Jour</Text>
              <Text style={[styles.cardValue, { color: colors.primary }]}>{todaySessions.length} sessions</Text>
            </View>
            <View style={styles.timeline}>
              {todaySessions.map((session) => {
                const color = CATEGORY_COLORS[session.category];
                return (
                  <View key={session.id} style={styles.timelineItem}>
                    <View style={styles.timelineLeft}>
                      <Text style={[styles.timelineHour, { color: colors.textMuted }]}>{session.startHour}h</Text>
                      <View style={[styles.timelineDot, { backgroundColor: color }]} />
                      <View style={[styles.timelineLine, { backgroundColor: `${color}30` }]} />
                    </View>
                    <View style={[styles.timelineContent, { borderBottomColor: isDark ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.04)' }]}>
                      <View style={styles.timelineRow}>
                        <Text style={[styles.timelineTitle, { color: colors.text }]} numberOfLines={1}>{session.taskTitle}</Text>
                        {session.completed ? <CheckCircle2 size={14} color={colors.success} /> : <Shield size={14} color={colors.error} />}
                      </View>
                      <View style={styles.timelineMeta}>
                        <View style={[styles.categoryDot, { backgroundColor: color }]} />
                        <Text style={[styles.timelineDuration, { color: colors.textMuted }]}>{session.duration} min</Text>
                      </View>
                    </View>
                  </View>
                );
              })}
            </View>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollView: { flex: 1 },
  scrollContent: { paddingHorizontal: 20, paddingBottom: 120 },
  header: { marginTop: 20, marginBottom: 20 },
  headerTitle: { fontSize: 32, fontWeight: '700' as const, letterSpacing: -0.5 },
  headerSubtitle: { fontSize: 15, marginTop: 4 },
  periodSelector: { flexDirection: 'row', borderRadius: 14, padding: 4, marginBottom: 20, borderWidth: 1 },
  periodTab: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: 10 },
  periodTabText: { fontSize: 14, fontWeight: '600' as const },
  kpiGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 16 },
  kpiTile: { width: (width - 50) / 2 - 5, borderRadius: 16, padding: 16, borderWidth: 1 },
  kpiIcon: { width: 36, height: 36, borderRadius: 10, justifyContent: 'center', alignItems: 'center', marginBottom: 10 },
  kpiValue: { fontSize: 28, fontWeight: '700' as const },
  kpiLabel: { fontSize: 12, marginTop: 4 },
  streakBanner: { flexDirection: 'row', alignItems: 'center', borderRadius: 14, padding: 16, gap: 14, marginBottom: 16, borderWidth: 1 },
  streakInfo: { flex: 1 },
  streakValue: { fontSize: 16, fontWeight: '700' as const },
  streakSub: { fontSize: 12, marginTop: 2 },
  syncCard: { borderRadius: 20, padding: 20, marginBottom: 16, borderWidth: 1 },
  syncHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 14 },
  syncTitle: { fontSize: 16, fontWeight: '600' as const },
  syncButton: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 14, marginBottom: 8 },
  syncButtonContent: { flex: 1 },
  syncButtonTitle: { fontSize: 14, fontWeight: '500' as const },
  syncButtonSub: { fontSize: 12, marginTop: 2, lineHeight: 16 },
  syncDot: { width: 8, height: 8, borderRadius: 4 },
  sectionSpacing: { height: 16 },
  card: { borderRadius: 20, padding: 20, marginBottom: 16, borderWidth: 1 },
  cardHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 16 },
  cardTitle: { fontSize: 16, fontWeight: '600' as const, flex: 1 },
  cardValue: { fontSize: 14, fontWeight: '600' as const },
  heatmapIcon: { width: 20, height: 20, justifyContent: 'center', alignItems: 'center' },
  miniGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 2, width: 18 },
  miniCell: { width: 7, height: 7, borderRadius: 2 },
  donutIconWrap: { flexDirection: 'row', gap: 2, width: 20, height: 20, alignItems: 'center', justifyContent: 'center' },
  donutSegment: { width: 5, height: 14, borderRadius: 2 },
  timeline: { gap: 4 },
  timelineItem: { flexDirection: 'row', gap: 12, minHeight: 56 },
  timelineLeft: { alignItems: 'center', width: 36 },
  timelineHour: { fontSize: 11, fontWeight: '500' as const, marginBottom: 6 },
  timelineDot: { width: 10, height: 10, borderRadius: 5 },
  timelineLine: { width: 2, flex: 1, marginTop: 4, borderRadius: 1 },
  timelineContent: { flex: 1, paddingBottom: 16, borderBottomWidth: 1 },
  timelineRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  timelineTitle: { fontSize: 14, fontWeight: '500' as const, flex: 1 },
  timelineMeta: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 6 },
  categoryDot: { width: 6, height: 6, borderRadius: 3 },
  timelineDuration: { fontSize: 12, marginLeft: 'auto' },
});
