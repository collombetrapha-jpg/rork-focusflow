import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Dimensions,
  ScrollView,
  TextInput,
  Platform,
} from 'react-native';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ArrowRight, Zap } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { useApp } from '@/lib/appContext';
import { useHabits, type OnboardingAnswers } from '@/lib/habitsContext';

const { width, height } = Dimensions.get('window');

interface OnboardingQuestion {
  id: keyof OnboardingAnswers;
  question: string;
  type: 'options' | 'text' | 'slider';
  options?: Array<{ label: string; value: string }>;
  placeholder?: string;
}

const QUESTIONS: OnboardingQuestion[] = [
  {
    id: 'distraction',
    question: 'Quel est ton principal ennemi de concentration ?',
    type: 'options',
    options: [
      { label: 'Mon téléphone et les réseaux sociaux', value: 'phone' },
      { label: 'Le bruit et mon environnement', value: 'environment' },
      { label: 'Mes propres pensées et le stress', value: 'thoughts' },
      { label: 'Le multitâche permanent', value: 'multitask' },
    ],
  },
  {
    id: 'rhythm',
    question: 'Quand es-tu le plus productif(ve) ?',
    type: 'options',
    options: [
      { label: '🌅  Tôt le matin (6h - 9h)', value: 'early_morning' },
      { label: '☀️  En matinée (9h - 12h)', value: 'morning' },
      { label: '🌤  L\'après-midi (14h - 17h)', value: 'afternoon' },
      { label: '🌙  Le soir (après 18h)', value: 'evening' },
    ],
  },
  {
    id: 'mentalLoad',
    question: 'Comment décrirais-tu ta charge mentale actuelle ?',
    type: 'options',
    options: [
      { label: 'Légère — Je gère bien mes tâches', value: 'light' },
      { label: 'Modérée — Parfois débordé(e)', value: 'moderate' },
      { label: 'Intense — Trop de choses à gérer', value: 'intense' },
    ],
  },
  {
    id: 'wakeTime',
    question: 'À quelle heure te réveilles-tu généralement ?',
    type: 'options',
    options: [
      { label: 'Avant 6h', value: '05:30' },
      { label: 'Entre 6h et 7h', value: '06:30' },
      { label: 'Entre 7h et 8h', value: '07:30' },
      { label: 'Entre 8h et 9h', value: '08:30' },
      { label: 'Après 9h', value: '09:30' },
    ],
  },
  {
    id: 'ambitionMinutes',
    question: 'Combien de minutes de focus profond vises-tu par jour ?',
    type: 'options',
    options: [
      { label: '🎯  30 minutes — Débutant', value: '30' },
      { label: '⚡  60 minutes — Intermédiaire', value: '60' },
      { label: '🔥  90 minutes — Avancé', value: '90' },
      { label: '🏆  120+ minutes — Elite', value: '120' },
    ],
  },
  {
    id: 'priorityProject',
    question: 'Quel est ton projet prioritaire en ce moment ?',
    type: 'text',
    placeholder: 'Ex: Rapport de stage, Apprentissage React...',
  },
  {
    id: 'acquisition',
    question: 'Comment nous avez-vous connu ?',
    type: 'options',
    options: [
      { label: 'App Store / Google Play', value: 'store' },
      { label: 'Recommandation d\'un ami', value: 'friend' },
      { label: 'Réseaux sociaux', value: 'social' },
      { label: 'Recherche Google', value: 'search' },
      { label: 'Autre', value: 'other' },
    ],
  },
];

function SplashStep({ onContinue }: { onContinue: () => void }) {
  const insets = useSafeAreaInsets();
  const fadeIn = useRef(new Animated.Value(0)).current;
  const slideUp = useRef(new Animated.Value(40)).current;
  const iconScale = useRef(new Animated.Value(0.3)).current;
  const lineWidth = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.spring(iconScale, { toValue: 1, friction: 6, tension: 50, useNativeDriver: true }),
      Animated.delay(200),
      Animated.parallel([
        Animated.timing(fadeIn, { toValue: 1, duration: 700, useNativeDriver: true }),
        Animated.timing(slideUp, { toValue: 0, duration: 700, useNativeDriver: true }),
      ]),
      Animated.timing(lineWidth, { toValue: 1, duration: 500, useNativeDriver: false }),
    ]).start();
  }, []);

  const animatedLineWidth = lineWidth.interpolate({ inputRange: [0, 1], outputRange: ['0%', '40%'] });

  return (
    <View style={styles.splashContainer}>
      <View style={styles.splashGlow} />
      <View style={styles.splashContent}>
        <Animated.View style={[styles.iconWrap, { transform: [{ scale: iconScale }] }]}>
          <View style={styles.iconRing}>
            <Zap size={48} color="#2DD4BF" />
          </View>
        </Animated.View>
        <Animated.View style={[styles.splashTextBlock, { opacity: fadeIn, transform: [{ translateY: slideUp }] }]}>
          <Text style={styles.brandName}>FocusFlow</Text>
          <Animated.View style={[styles.accentLine, { width: animatedLineWidth }]} />
          <Text style={styles.splashMission}>
            Dans un monde distrait, la concentration{' '}est un super-pouvoir.
          </Text>
          <Text style={styles.splashTagline}>
            Bienvenue dans{' '}<Text style={styles.splashHighlight}>FocusFlow</Text>,{' '}débloquez le vôtre.
          </Text>
        </Animated.View>
      </View>
      <Animated.View style={[styles.splashBottom, { opacity: fadeIn, paddingBottom: insets.bottom + 20 }]}>
        <TouchableOpacity style={styles.ctaButton} onPress={onContinue} activeOpacity={0.8}>
          <Text style={styles.ctaButtonText}>Je récupère ma concentration</Text>
          <ArrowRight size={20} color="#050B14" />
        </TouchableOpacity>
      </Animated.View>
    </View>
  );
}

function QuestionStep({
  question,
  selectedValue,
  onSelect,
  onContinue,
  textValue,
  onTextChange,
  step,
  totalSteps,
}: {
  question: OnboardingQuestion;
  selectedValue: string;
  onSelect: (value: string) => void;
  onContinue: () => void;
  textValue: string;
  onTextChange: (text: string) => void;
  step: number;
  totalSteps: number;
}) {
  const insets = useSafeAreaInsets();
  const canContinue = question.type === 'text' ? textValue.trim().length > 0 : selectedValue !== '';

  return (
    <View style={styles.questionContainer}>
      <View style={[styles.progressBar, { marginTop: insets.top + 10 }]}>
        <View style={[styles.progressFill, { width: `${((step + 1) / totalSteps) * 100}%` }]} />
      </View>
      <Text style={styles.stepIndicator}>{step + 1} / {totalSteps}</Text>

      <ScrollView contentContainerStyle={styles.questionScroll} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        <Text style={styles.questionText}>{question.question}</Text>

        {question.type === 'text' ? (
          <View style={styles.textInputContainer}>
            <TextInput
              style={styles.textInput}
              placeholder={question.placeholder}
              placeholderTextColor="rgba(255,255,255,0.3)"
              value={textValue}
              onChangeText={onTextChange}
              autoFocus
              returnKeyType="done"
              onSubmitEditing={canContinue ? onContinue : undefined}
            />
          </View>
        ) : (
          <View style={styles.optionsContainer}>
            {question.options?.map((option, idx) => {
              const isSelected = selectedValue === option.value;
              return (
                <TouchableOpacity
                  key={option.value}
                  style={[styles.optionCard, isSelected && styles.optionCardSelected]}
                  onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    onSelect(option.value);
                  }}
                  activeOpacity={0.7}
                >
                  <Text style={[styles.optionText, isSelected && styles.optionTextSelected]}>{option.label}</Text>
                  {isSelected && <View style={styles.selectedDot} />}
                </TouchableOpacity>
              );
            })}
          </View>
        )}
      </ScrollView>

      {canContinue && (
        <View style={[styles.questionBottom, { paddingBottom: insets.bottom + 20 }]}>
          <TouchableOpacity style={styles.ctaButton} onPress={onContinue} activeOpacity={0.8}>
            <Text style={styles.ctaButtonText}>Continuer</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

function BreathingBubbleStep({ onComplete }: { onComplete: () => void }) {
  const bubbleScale = useRef(new Animated.Value(0.4)).current;
  const bubbleOpacity = useRef(new Animated.Value(0.6)).current;
  const textOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(textOpacity, { toValue: 1, duration: 600, useNativeDriver: true }).start();

    const breatheLoop = Animated.loop(
      Animated.sequence([
        Animated.parallel([
          Animated.timing(bubbleScale, { toValue: 1.2, duration: 1500, useNativeDriver: true }),
          Animated.timing(bubbleOpacity, { toValue: 1, duration: 1500, useNativeDriver: true }),
        ]),
        Animated.parallel([
          Animated.timing(bubbleScale, { toValue: 0.6, duration: 1500, useNativeDriver: true }),
          Animated.timing(bubbleOpacity, { toValue: 0.4, duration: 1500, useNativeDriver: true }),
        ]),
      ])
    );
    breatheLoop.start();

    const timer = setTimeout(() => {
      breatheLoop.stop();
      onComplete();
    }, 3500);

    return () => {
      clearTimeout(timer);
      breatheLoop.stop();
    };
  }, []);

  return (
    <View style={styles.breathingContainer}>
      <Animated.View style={[styles.breathingBubble, { transform: [{ scale: bubbleScale }], opacity: bubbleOpacity }]}>
        <View style={styles.bubbleInner} />
        <View style={styles.bubbleGlow} />
      </Animated.View>

      <Animated.View style={[styles.breathingTextBlock, { opacity: textOpacity }]}>
        <Text style={styles.breathingTitle}>Analyse de votre profil...</Text>
        <Text style={styles.breathingSubtitle}>Création de votre programme personnalisé.</Text>
      </Animated.View>
    </View>
  );
}

export default function OnboardingScreen() {
  const { completeOnboarding } = useApp();
  const { saveOnboardingAnswers } = useHabits();
  const [step, setStep] = useState<'splash' | number | 'breathing'>('splash');
  const [answers, setAnswers] = useState<Record<string, string>>({
    distraction: '',
    rhythm: '',
    mentalLoad: '',
    wakeTime: '',
    ambitionMinutes: '',
    priorityProject: '',
    acquisition: '',
  });

  const fadeAnim = useRef(new Animated.Value(1)).current;

  const transitionTo = useCallback((nextStep: 'splash' | number | 'breathing') => {
    Animated.timing(fadeAnim, { toValue: 0, duration: 200, useNativeDriver: true }).start(() => {
      setStep(nextStep);
      Animated.timing(fadeAnim, { toValue: 1, duration: 300, useNativeDriver: true }).start();
    });
  }, [fadeAnim]);

  const handleSplashContinue = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    transitionTo(0);
  };

  const handleQuestionSelect = (questionId: string, value: string) => {
    setAnswers(prev => ({ ...prev, [questionId]: value }));
  };

  const handleQuestionContinue = (currentIndex: number) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (currentIndex < QUESTIONS.length - 1) {
      transitionTo(currentIndex + 1);
    } else {
      transitionTo('breathing');
    }
  };

  const handleBreathingComplete = async () => {
    await saveOnboardingAnswers(answers as unknown as OnboardingAnswers);
    await completeOnboarding();
    router.replace('/paywall');
  };

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <Animated.View style={[styles.animatedWrap, { opacity: fadeAnim }]}>
        {step === 'splash' && <SplashStep onContinue={handleSplashContinue} />}
        {typeof step === 'number' && (
          <QuestionStep
            question={QUESTIONS[step]}
            selectedValue={answers[QUESTIONS[step].id] || ''}
            onSelect={(val) => handleQuestionSelect(QUESTIONS[step].id, val)}
            onContinue={() => handleQuestionContinue(step)}
            textValue={answers[QUESTIONS[step].id] || ''}
            onTextChange={(text) => handleQuestionSelect(QUESTIONS[step].id, text)}
            step={step}
            totalSteps={QUESTIONS.length}
          />
        )}
        {step === 'breathing' && <BreathingBubbleStep onComplete={handleBreathingComplete} />}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#050B14' },
  animatedWrap: { flex: 1 },

  splashContainer: { flex: 1 },
  splashGlow: { position: 'absolute', top: height * 0.15, alignSelf: 'center', width: 300, height: 300, borderRadius: 150, backgroundColor: 'rgba(45, 212, 191, 0.04)' },
  splashContent: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 40 },
  iconWrap: { marginBottom: 48 },
  iconRing: { width: 100, height: 100, borderRadius: 50, borderWidth: 2, borderColor: 'rgba(45, 212, 191, 0.3)', backgroundColor: 'rgba(45, 212, 191, 0.08)', justifyContent: 'center', alignItems: 'center' },
  splashTextBlock: { alignItems: 'center' },
  brandName: { fontSize: 42, fontWeight: '800' as const, color: '#FFFFFF', letterSpacing: -1, marginBottom: 16 },
  accentLine: { height: 3, borderRadius: 2, backgroundColor: '#2DD4BF', marginBottom: 32 },
  splashMission: { fontSize: 20, color: 'rgba(255,255,255,0.6)', textAlign: 'center', lineHeight: 30, fontWeight: '400' as const, marginBottom: 16 },
  splashTagline: { fontSize: 18, color: 'rgba(255,255,255,0.5)', textAlign: 'center', lineHeight: 28, fontWeight: '300' as const },
  splashHighlight: { color: '#2DD4BF', fontWeight: '600' as const },
  splashBottom: { paddingHorizontal: 32 },

  ctaButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 18, borderRadius: 24, gap: 10, backgroundColor: '#2DD4BF' },
  ctaButtonText: { fontSize: 17, fontWeight: '700' as const, color: '#050B14' },

  progressBar: { height: 4, backgroundColor: 'rgba(255,255,255,0.06)', marginHorizontal: 24, borderRadius: 2 },
  progressFill: { height: '100%', backgroundColor: '#2DD4BF', borderRadius: 2 },
  stepIndicator: { fontSize: 13, color: 'rgba(255,255,255,0.35)', textAlign: 'center', marginTop: 12, fontWeight: '500' as const },
  questionContainer: { flex: 1 },
  questionScroll: { paddingHorizontal: 28, paddingTop: 32 },
  questionText: { fontSize: 26, fontWeight: '700' as const, color: '#FFFFFF', lineHeight: 36, marginBottom: 32 },
  optionsContainer: { gap: 14 },
  optionCard: {
    backgroundColor: '#0D1421',
    borderRadius: 16,
    padding: 20,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.06)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  optionCardSelected: { borderColor: '#2DD4BF', backgroundColor: 'rgba(45, 212, 191, 0.06)' },
  optionText: { fontSize: 15, color: 'rgba(255,255,255,0.8)', fontWeight: '500' as const, lineHeight: 22, flex: 1 },
  optionTextSelected: { color: '#FFFFFF' },
  selectedDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: '#2DD4BF', marginLeft: 12 },
  questionBottom: { paddingHorizontal: 28 },

  textInputContainer: { marginBottom: 20 },
  textInput: {
    backgroundColor: '#0D1421',
    borderRadius: 16,
    padding: 20,
    fontSize: 16,
    color: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: 'rgba(45, 212, 191, 0.2)',
    fontWeight: '500' as const,
  },

  breathingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#050B14' },
  breathingBubble: { width: 160, height: 160, borderRadius: 80, justifyContent: 'center', alignItems: 'center', marginBottom: 60 },
  bubbleInner: { width: 160, height: 160, borderRadius: 80, backgroundColor: 'rgba(45, 212, 191, 0.25)' },
  bubbleGlow: { position: 'absolute', width: 200, height: 200, borderRadius: 100, backgroundColor: 'rgba(45, 212, 191, 0.08)' },
  breathingTextBlock: { alignItems: 'center', paddingHorizontal: 40 },
  breathingTitle: { fontSize: 22, fontWeight: '700' as const, color: '#FFFFFF', textAlign: 'center', marginBottom: 10 },
  breathingSubtitle: { fontSize: 15, color: 'rgba(255,255,255,0.5)', textAlign: 'center', lineHeight: 22 },
});
