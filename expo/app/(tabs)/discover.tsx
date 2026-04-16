import React, { useState, useCallback } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { BookOpen, Clock, ChevronRight, Play, Check, Sparkles } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import * as Haptics from 'expo-haptics';
import { useTheme } from '@/lib/themeContext';
import { useApp } from '@/lib/appContext';
import { MOCK_PROGRAMS, type Program } from '@/mocks/programs';

function ProgramCard({
  program,
  onEnroll,
  isEnrolled,
}: {
  program: Program;
  onEnroll: (id: string) => void;
  isEnrolled: boolean;
}) {
  const { colors, isDark } = useTheme();

  return (
    <View
      style={[
        styles.programCard,
        {
          backgroundColor: isDark
            ? `${program.color}15`
            : `${program.color}10`,
          borderColor: isDark
            ? `${program.color}25`
            : `${program.color}20`,
        },
      ]}
    >
      <View style={styles.programContent}>
        <Text style={[styles.programTitle, { color: colors.text }]}>{program.title}</Text>
        <Text style={[styles.programDesc, { color: colors.textSecondary }]} numberOfLines={2}>
          {program.description}
        </Text>

        {isEnrolled ? (
          <View style={[styles.enrolledBadge, { backgroundColor: isDark ? 'rgba(34,197,94,0.15)' : 'rgba(34,197,94,0.1)' }]}>
            <Check size={14} color={colors.success} />
            <Text style={[styles.enrolledText, { color: colors.success }]}>Inscrit</Text>
          </View>
        ) : (
          <TouchableOpacity
            style={[styles.startButton, { backgroundColor: program.color }]}
            onPress={() => onEnroll(program.id)}
            activeOpacity={0.8}
          >
            <Play size={14} color="#000000" fill="#000000" />
            <Text style={styles.startButtonText}>Démarrer</Text>
          </TouchableOpacity>
        )}

        <View style={styles.programMeta}>
          <BookOpen size={14} color={colors.textMuted} />
          <Text style={[styles.programDuration, { color: colors.textMuted }]}>{program.duration}</Text>
        </View>
      </View>
      <View style={[styles.emojiSide, { backgroundColor: isDark ? `${program.color}20` : `${program.color}15` }]}>
        <Text style={styles.programEmoji}>{program.emoji}</Text>
      </View>
    </View>
  );
}

function ArticleCard({ title, readTime, category }: { title: string; readTime: string; category: string }) {
  const { colors, isDark } = useTheme();

  return (
    <TouchableOpacity
      style={[styles.articleCard, { backgroundColor: colors.surface, borderColor: colors.cardBorder }]}
      activeOpacity={0.7}
    >
      <View style={styles.articleContent}>
        <Text style={[styles.articleCategory, { color: colors.primary }]}>{category}</Text>
        <Text style={[styles.articleTitle, { color: colors.text }]}>{title}</Text>
        <View style={styles.articleMeta}>
          <Clock size={12} color={colors.textMuted} />
          <Text style={[styles.articleReadTime, { color: colors.textMuted }]}>{readTime}</Text>
        </View>
      </View>
      <ChevronRight size={18} color={colors.textMuted} />
    </TouchableOpacity>
  );
}

const ARTICLES = [
  { title: 'Les neurosciences du Deep Work', readTime: '5 min', category: 'Science' },
  { title: '7 techniques de concentration utilisées par les CEOs', readTime: '8 min', category: 'Productivité' },
  { title: 'Comment créer un environnement sans distraction', readTime: '4 min', category: 'Environnement' },
  { title: 'Le pouvoir de la routine matinale', readTime: '6 min', category: 'Habitudes' },
  { title: 'Méditation et performance cognitive', readTime: '5 min', category: 'Bien-être' },
];

export default function DiscoverScreen() {
  const insets = useSafeAreaInsets();
  const { colors, isDark } = useTheme();
  const { enrolledPrograms, enrollProgram } = useApp();
  const [activeSection, setActiveSection] = useState<'articles' | 'programs'>('programs');

  const handleEnroll = useCallback((id: string) => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    enrollProgram(id);
  }, [enrollProgram]);

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingTop: insets.top }]}>
      <StatusBar style={colors.statusBar} />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={[styles.headerTitle, { color: colors.text }]}>Découvrir</Text>
          <Text style={[styles.headerSubtitle, { color: colors.textSecondary }]}>
            Programmes et articles pour progresser
          </Text>
        </View>

        <View style={[styles.segmentControl, { backgroundColor: colors.surface, borderColor: colors.cardBorder }]}>
          <TouchableOpacity
            style={[styles.segment, activeSection === 'articles' && { backgroundColor: colors.primary }]}
            onPress={() => setActiveSection('articles')}
          >
            <Text style={[styles.segmentText, activeSection === 'articles' ? styles.segmentTextActive : { color: colors.textMuted }]}>
              Articles
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.segment, activeSection === 'programs' && { backgroundColor: colors.primary }]}
            onPress={() => setActiveSection('programs')}
          >
            <Text style={[styles.segmentText, activeSection === 'programs' ? styles.segmentTextActive : { color: colors.textMuted }]}>
              Programmes
            </Text>
          </TouchableOpacity>
        </View>

        {activeSection === 'programs' ? (
          <View style={styles.programsList}>
            {MOCK_PROGRAMS.map((program) => (
              <ProgramCard
                key={program.id}
                program={program}
                onEnroll={handleEnroll}
                isEnrolled={enrolledPrograms.includes(program.id)}
              />
            ))}
          </View>
        ) : (
          <View style={styles.articlesList}>
            {ARTICLES.map((article, i) => (
              <ArticleCard key={i} {...article} />
            ))}
          </View>
        )}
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
    marginBottom: 20,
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
  segmentControl: {
    flexDirection: 'row',
    borderRadius: 14,
    padding: 4,
    marginBottom: 24,
    borderWidth: 1,
  },
  segment: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 10,
  },
  segmentText: {
    fontSize: 14,
    fontWeight: '600' as const,
  },
  segmentTextActive: {
    color: '#000000',
  },
  programsList: {
    gap: 16,
  },
  programCard: {
    borderRadius: 20,
    padding: 20,
    flexDirection: 'row',
    borderWidth: 1,
    overflow: 'hidden',
  },
  programContent: {
    flex: 1,
    paddingRight: 12,
  },
  programTitle: {
    fontSize: 18,
    fontWeight: '700' as const,
    marginBottom: 6,
    lineHeight: 24,
  },
  programDesc: {
    fontSize: 13,
    lineHeight: 18,
    marginBottom: 14,
  },
  startButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 10,
    alignSelf: 'flex-start',
    marginBottom: 12,
  },
  startButtonText: {
    fontSize: 13,
    fontWeight: '700' as const,
    color: '#000000',
  },
  enrolledBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 10,
    alignSelf: 'flex-start',
    marginBottom: 12,
  },
  enrolledText: {
    fontSize: 13,
    fontWeight: '700' as const,
  },
  programMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  programDuration: {
    fontSize: 12,
    fontWeight: '500' as const,
  },
  emojiSide: {
    width: 80,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  programEmoji: {
    fontSize: 40,
  },
  articlesList: {
    gap: 10,
  },
  articleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
  },
  articleContent: {
    flex: 1,
  },
  articleCategory: {
    fontSize: 11,
    fontWeight: '700' as const,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  articleTitle: {
    fontSize: 15,
    fontWeight: '600' as const,
    marginBottom: 6,
    lineHeight: 20,
  },
  articleMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  articleReadTime: {
    fontSize: 12,
  },
});
