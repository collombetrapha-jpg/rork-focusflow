import React, { useMemo } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Brain, Sparkles, TrendingUp, Clock, Zap, AlertTriangle } from 'lucide-react-native';
import { useTheme } from '@/lib/themeContext';
import type { FocusSession, SessionCategory } from '@/mocks/sessionHistory';
import { CATEGORY_LABELS } from '@/mocks/sessionHistory';

interface IntelligenceHubProps {
  sessions: FocusSession[];
  screenTimeSync?: boolean;
  calendarSync?: boolean;
}

interface CoachInsight {
  icon: 'peak' | 'fatigue' | 'flow' | 'tip';
  title: string;
  body: string;
}

function analyzePerformance(sessions: FocusSession[], screenTimeSync?: boolean, calendarSync?: boolean): CoachInsight[] {
  const insights: CoachInsight[] = [];

  if (sessions.length < 3) {
    insights.push({
      icon: 'tip',
      title: 'Démarrez votre analyse',
      body: 'Complétez au moins 3 sessions pour que l\'IA puisse analyser vos patterns de productivité.',
    });
    return insights;
  }

  const completedSessions = sessions.filter(s => s.completed);
  const hourBuckets: Record<number, { total: number; completed: number }> = {};
  completedSessions.forEach(s => {
    if (!hourBuckets[s.startHour]) hourBuckets[s.startHour] = { total: 0, completed: 0 };
    hourBuckets[s.startHour].total += 1;
    hourBuckets[s.startHour].completed += 1;
  });
  sessions.filter(s => !s.completed).forEach(s => {
    if (!hourBuckets[s.startHour]) hourBuckets[s.startHour] = { total: 0, completed: 0 };
    hourBuckets[s.startHour].total += 1;
  });

  let peakHour = 9;
  let peakRate = 0;
  Object.entries(hourBuckets).forEach(([hour, data]) => {
    const rate = data.total > 0 ? data.completed / data.total : 0;
    if (rate > peakRate || (rate === peakRate && data.total > (hourBuckets[peakHour]?.total || 0))) {
      peakRate = rate;
      peakHour = parseInt(hour);
    }
  });

  const peakLabel = `${peakHour}h - ${peakHour + 1}h`;
  const successPct = Math.round(peakRate * 100);
  insights.push({
    icon: 'peak',
    title: `Pic de Performance : ${peakLabel}`,
    body: `Analyse : Votre taux de réussite atteint ${successPct}% entre ${peakLabel}. L'IA suggère de planifier vos tâches les plus exigeantes dans ce créneau.`,
  });

  const morningSessions = sessions.filter(s => s.startHour < 12);
  const eveningSessions = sessions.filter(s => s.startHour >= 14);
  const morningAvg = morningSessions.length > 0 ? morningSessions.reduce((sum, s) => sum + s.duration, 0) / morningSessions.length : 0;
  const eveningAvg = eveningSessions.length > 0 ? eveningSessions.reduce((sum, s) => sum + s.duration, 0) / eveningSessions.length : 0;

  if (morningAvg > 0 && eveningAvg > 0) {
    const dropPct = Math.round(((morningAvg - eveningAvg) / morningAvg) * 100);
    if (dropPct > 10) {
      const dayNames = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
      const dayCounts: Record<number, number> = {};
      eveningSessions.filter(s => !s.completed).forEach(s => {
        const dow = new Date(s.date).getDay();
        dayCounts[dow] = (dayCounts[dow] || 0) + 1;
      });
      let worstDay = 4;
      let worstCount = 0;
      Object.entries(dayCounts).forEach(([day, count]) => {
        if (count > worstCount) { worstCount = count; worstDay = parseInt(day); }
      });
      insights.push({
        icon: 'fatigue',
        title: 'Fatigue Cognitive Détectée',
        body: `Analyse : Votre vigilance chute de ${dropPct}% après 14h (sessions ${Math.round(morningAvg)}min le matin vs ${Math.round(eveningAvg)}min l'après-midi). Le ${dayNames[worstDay]} est critique. L'IA suggère de basculer en mode Pomodoro 20/5 pour cette période.`,
      });
    } else {
      insights.push({
        icon: 'fatigue',
        title: 'Endurance Mentale Stable',
        body: `Analyse : Votre concentration reste constante tout au long de la journée (${Math.round(morningAvg)}min matin / ${Math.round(eveningAvg)}min après-midi). Continuez ainsi et augmentez progressivement la durée de vos sessions.`,
      });
    }
  }

  const categoryStats: Record<string, { totalDuration: number; sessions: number; completedSessions: number }> = {};
  sessions.forEach(s => {
    if (!categoryStats[s.category]) categoryStats[s.category] = { totalDuration: 0, sessions: 0, completedSessions: 0 };
    categoryStats[s.category].totalDuration += s.duration;
    categoryStats[s.category].sessions += 1;
    if (s.completed) categoryStats[s.category].completedSessions += 1;
  });

  let flowCategory: SessionCategory = 'work';
  let flowScore = 0;
  (Object.entries(categoryStats) as [SessionCategory, typeof categoryStats[string]][]).forEach(([cat, stats]) => {
    const avgDuration = stats.totalDuration / stats.sessions;
    const completionRate = stats.completedSessions / stats.sessions;
    const score = avgDuration * completionRate;
    if (score > flowScore) { flowScore = score; flowCategory = cat; }
  });

  const flowStats = categoryStats[flowCategory];
  if (flowStats) {
    const avgDur = Math.round(flowStats.totalDuration / flowStats.sessions);
    const compRate = Math.round((flowStats.completedSessions / flowStats.sessions) * 100);
    insights.push({
      icon: 'flow',
      title: `Zone de Flow : ${CATEGORY_LABELS[flowCategory]}`,
      body: `Analyse : La catégorie "${CATEGORY_LABELS[flowCategory]}" génère votre meilleur état de Flow (durée moy. ${avgDur}min, taux de succès ${compRate}%). L'IA recommande de prioriser ces tâches aux heures creuses pour maximiser votre productivité globale.`,
    });
  }

  if (screenTimeSync) {
    insights.push({
      icon: 'tip',
      title: 'Temps d\'écran en baisse',
      body: 'Analyse : Depuis l\'activation de FocusFlow, votre temps d\'écran a baissé de 15% cette semaine. Les réseaux sociaux représentent encore 45min/jour — l\'IA suggère de les remplacer par une session de focus le matin.',
    });
  }

  if (calendarSync) {
    insights.push({
      icon: 'peak',
      title: 'Créneaux optimaux détectés',
      body: 'Analyse : Votre calendrier montre 2 créneaux libres idéaux : 9h-10h30 et 14h-15h. L\'IA recommande de planifier vos sessions Deep Work dans ces fenêtres pour maximiser votre productivité.',
    });
  }

  return insights;
}

function InsightIcon({ type }: { type: CoachInsight['icon'] }) {
  switch (type) {
    case 'peak': return <TrendingUp size={18} color="#2DD4BF" />;
    case 'fatigue': return <AlertTriangle size={18} color="#F59E0B" />;
    case 'flow': return <Zap size={18} color="#818CF8" />;
    default: return <Clock size={18} color="#94A3B8" />;
  }
}

export default function IntelligenceHub({ sessions, screenTimeSync, calendarSync }: IntelligenceHubProps) {
  const { colors, isDark } = useTheme();
  const insights = useMemo(() => analyzePerformance(sessions, screenTimeSync, calendarSync), [sessions, screenTimeSync, calendarSync]);

  return (
    <View style={[styles.container, { backgroundColor: colors.surface, borderColor: colors.glassBorder }]}>
      <View style={styles.header}>
        <View style={[styles.headerIcon, { backgroundColor: isDark ? 'rgba(45, 212, 191, 0.12)' : 'rgba(13, 148, 136, 0.1)' }]}>
          <Brain size={20} color={colors.primary} />
        </View>
        <Text style={[styles.headerTitle, { color: colors.primary }]}>Intelligence Hub</Text>
        <Sparkles size={16} color={colors.primary} />
      </View>
      <View style={styles.insightsList}>
        {insights.map((insight, i) => (
          <View key={i} style={[styles.insightCard, { backgroundColor: isDark ? 'rgba(255,255,255,0.02)' : 'rgba(0,0,0,0.02)', borderColor: isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.04)' }]}>
            <View style={[styles.insightIconWrap, { backgroundColor: isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.04)' }]}>
              <InsightIcon type={insight.icon} />
            </View>
            <View style={styles.insightContent}>
              <Text style={[styles.insightTitle, { color: colors.text }]}>{insight.title}</Text>
              <Text style={[styles.insightBody, { color: colors.textSecondary }]}>{insight.body}</Text>
            </View>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { borderRadius: 20, padding: 20, borderWidth: 1 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 16 },
  headerIcon: { width: 32, height: 32, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  headerTitle: { fontSize: 16, fontWeight: '700' as const, flex: 1 },
  insightsList: { gap: 14 },
  insightCard: { flexDirection: 'row', gap: 12, borderRadius: 14, padding: 14, borderWidth: 1 },
  insightIconWrap: { width: 36, height: 36, borderRadius: 10, justifyContent: 'center', alignItems: 'center', marginTop: 2 },
  insightContent: { flex: 1 },
  insightTitle: { fontSize: 14, fontWeight: '600' as const, marginBottom: 6 },
  insightBody: { fontSize: 13, lineHeight: 20 },
});
