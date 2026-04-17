import React, { useState, useRef, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Animated,
  Dimensions,
  TextInput,
  AppState,
  Alert,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import {
  Brain,
  Timer,
  Plus,
  Check,
  Trash2,
  Play,
  Pause,
  RotateCcw,
  Sparkles,
  X,
  ChevronDown,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { useTheme } from '@/lib/themeContext';
import { useApp, type FocusTabMode, type TodoItem } from '@/lib/appContext';
import { useSocial } from '@/lib/social/SocialContext';
import MusicPlayer from '@/components/MusicPlayer';

const { width } = Dimensions.get('window');

const AI_RESPONSES: Record<string, string[]> = {
  default: [
    'Identifier les objectifs principaux',
    'Lister les ressources nécessaires',
    'Planifier les étapes concrètes',
    'Définir les critères de réussite',
  ],
};

interface AITask {
  title: string;
  method: string;
  duration: number;
}

function generateAITasks(input: string): AITask[] {
  const lower = input.toLowerCase();
  if (lower.includes('rapport') || lower.includes('rédaction') || lower.includes('mémoire')) {
    return [
      { title: `Cartographie des sources pour "${input}"`, method: 'Deep Work — collecte ciblée et hiérarchisation des références fiables (académiques, primaires).', duration: 20 },
      { title: 'Plan détaillé hiérarchisé', method: 'Méthode pyramidale : thèse, arguments principaux, sous-arguments avec preuves.', duration: 25 },
      { title: 'Rédaction de l\'introduction et thèse', method: 'Time-boxing strict — phrase-clé puis dérouler en flux sans correction.', duration: 30 },
      { title: 'Rédaction des sections principales', method: 'Deep Work bloc unique, sans relecture, focus sur le volume rédigé.', duration: 35 },
      { title: 'Relecture et correction', method: 'Lecture inversée paragraphe par paragraphe pour repérer les erreurs.', duration: 20 },
      { title: 'Mise en forme et bibliographie', method: 'Application du gabarit, citations, table des matières automatique.', duration: 15 },
    ];
  }
  if (lower.includes('code') || lower.includes('développ') || lower.includes('app') || lower.includes('react')) {
    return [
      { title: `Spécifications techniques de "${input}"`, method: 'Définir scope, contraintes, dépendances et critères d\'acceptation.', duration: 15 },
      { title: 'Architecture et schéma de données', method: 'Diagramme des composants, flux de données et arborescence dossiers.', duration: 25 },
      { title: 'Implémentation du cœur métier', method: 'Deep Work — code la logique principale sans interruption ni notification.', duration: 35 },
      { title: 'Intégration UI et états', method: 'Connecter les composants visuels au state, gérer chargement et erreurs.', duration: 30 },
      { title: 'Tests unitaires et edge cases', method: 'Couverture des cas limites, mocks et assertions sur chaque branche.', duration: 25 },
      { title: 'Refactor et documentation', method: 'Nettoyage, extraction de hooks/utils, README et commentaires de fonction.', duration: 15 },
    ];
  }
  if (lower.includes('étud') || lower.includes('révision') || lower.includes('examen') || lower.includes('cours')) {
    return [
      { title: `Synthèse active de "${input}"`, method: 'Lecture rapide puis reformulation à l\'écrit sans regarder le cours.', duration: 20 },
      { title: 'Fiches mnémotechniques structurées', method: 'Cornell Method : mots-clés, résumé, questions auto-générées.', duration: 25 },
      { title: 'Récupération espacée (active recall)', method: 'Auto-questionnement à blanc, identifier les zones floues.', duration: 25 },
      { title: 'Exercices ciblés sur les zones faibles', method: 'Deep Work — entraînement intensif sur les concepts difficiles repérés.', duration: 30 },
      { title: 'Carte mentale de connexion', method: 'Relier les notions entre elles pour ancrer la compréhension globale.', duration: 20 },
      { title: 'Révision finale en conditions réelles', method: 'Simulation chronométrée type examen, sans notes.', duration: 30 },
    ];
  }
  return [
    { title: `Définir l\'objectif S.M.A.R.T. de "${input}"`, method: 'Spécifique, Mesurable, Atteignable, Réaliste, Temporel — par écrit.', duration: 10 },
    { title: 'Décomposition en sous-tâches', method: 'Méthode WBS — découper jusqu\'à des actions réalisables en < 30 min.', duration: 15 },
    { title: 'Priorisation Eisenhower', method: 'Classer chaque sous-tâche : urgent/important pour ordonnancer.', duration: 10 },
    { title: 'Exécution de la sous-tâche prioritaire', method: 'Deep Work — bloc isolé, notifications coupées, mode strict activé.', duration: 30 },
    { title: 'Revue d\'avancement et ajustement', method: 'Comparer prévu vs réalisé, identifier les blocages, replanifier.', duration: 10 },
    { title: 'Finalisation et capitalisation', method: 'Documenter résultats, leçons apprises et prochaines étapes.', duration: 15 },
  ];
}

function CoachMode({ colors, isDark }: { colors: ReturnType<typeof useTheme>['colors']; isDark: boolean }) {
  const [input, setInput] = useState('');
  const [generatedTasks, setGeneratedTasks] = useState<AITask[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const dotAnims = [
    useRef(new Animated.Value(0)).current,
    useRef(new Animated.Value(0)).current,
    useRef(new Animated.Value(0)).current,
  ];

  const handleDecompose = useCallback(() => {
    if (!input.trim()) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setIsGenerating(true);
    setGeneratedTasks([]);

    dotAnims.forEach((anim, i) => {
      Animated.loop(
        Animated.sequence([
          Animated.delay(i * 200),
          Animated.timing(anim, { toValue: 1, duration: 400, useNativeDriver: true }),
          Animated.timing(anim, { toValue: 0, duration: 400, useNativeDriver: true }),
        ])
      ).start();
    });

    setTimeout(() => {
      const tasks = generateAITasks(input.trim());
      setGeneratedTasks(tasks);
      setIsGenerating(false);
      dotAnims.forEach(a => a.stopAnimation());
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }, 1800);
  }, [input]);

  return (
    <View style={styles.coachContainer}>
      <View style={[styles.coachCard, { backgroundColor: colors.surface, borderColor: colors.cardBorder }]}>
        <View style={styles.coachHeader}>
          <View style={[styles.coachIconWrap, { backgroundColor: isDark ? 'rgba(45, 212, 191, 0.1)' : 'rgba(13, 148, 136, 0.08)' }]}>
            <Brain size={20} color={colors.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.coachTitle, { color: colors.text }]}>Coach IA</Text>
            <Text style={[styles.coachSubtitle, { color: colors.textMuted }]}>Décomposez vos objectifs</Text>
          </View>
          <Sparkles size={16} color={colors.primary} />
        </View>

        <View style={[styles.inputRow, { backgroundColor: colors.inputBg }]}>
          <TextInput
            style={[styles.coachInput, { color: colors.text }]}
            placeholder="Décrivez votre objectif..."
            placeholderTextColor={colors.textMuted}
            value={input}
            onChangeText={setInput}
            returnKeyType="done"
            onSubmitEditing={handleDecompose}
          />
          <TouchableOpacity
            style={[styles.decomposeBtn, { backgroundColor: colors.primary, opacity: input.trim() ? 1 : 0.4 }]}
            onPress={handleDecompose}
            disabled={!input.trim() || isGenerating}
          >
            <Text style={styles.decomposeBtnText}>Décomposer</Text>
          </TouchableOpacity>
        </View>

        {isGenerating && (
          <View style={styles.generatingRow}>
            <Text style={[styles.generatingText, { color: colors.textSecondary }]}>L'IA analyse votre objectif</Text>
            <View style={styles.dotsRow}>
              {dotAnims.map((anim, i) => (
                <Animated.View key={i} style={[styles.loadingDot, { backgroundColor: colors.primary, opacity: anim }]} />
              ))}
            </View>
          </View>
        )}

        {generatedTasks.length > 0 && (
          <View style={styles.tasksResult}>
            <Text style={[styles.tasksResultTitle, { color: colors.primary }]}>Plan d'action généré · 6 étapes</Text>
            {generatedTasks.map((task, i) => (
              <View key={i} style={[styles.taskResultItem, { backgroundColor: isDark ? 'rgba(45, 212, 191, 0.04)' : 'rgba(13, 148, 136, 0.04)', borderColor: isDark ? 'rgba(45, 212, 191, 0.08)' : 'rgba(13, 148, 136, 0.06)' }]}>
                <View style={[styles.taskResultNum, { backgroundColor: colors.primary }]}>
                  <Text style={styles.taskResultNumText}>{i + 1}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <View style={styles.taskResultHeaderRow}>
                    <Text style={[styles.taskResultText, { color: colors.text }]} numberOfLines={2}>{task.title}</Text>
                    <View style={[styles.durationPill, { backgroundColor: isDark ? 'rgba(45, 212, 191, 0.12)' : 'rgba(13, 148, 136, 0.1)' }]}>
                      <Text style={[styles.durationPillText, { color: colors.primary }]}>{task.duration}m</Text>
                    </View>
                  </View>
                  <Text style={[styles.taskMethodText, { color: colors.textSecondary }]}>{task.method}</Text>
                </View>
              </View>
            ))}
          </View>
        )}
      </View>
    </View>
  );
}

function PomodoroMode({ colors, isDark }: { colors: ReturnType<typeof useTheme>['colors']; isDark: boolean }) {
  const { defaultDuration, strictModeEnabled, addSession, activeSound, isSoundPlaying, toggleSound, isPremium } = useApp();
  const { addFocusMinutes } = useSocial();

  const totalSeconds = defaultDuration * 60;
  const [timeLeft, setTimeLeft] = useState(totalSeconds);
  const [isRunning, setIsRunning] = useState(false);
  const [isBreak, setIsBreak] = useState(false);
  const [sessionFailed, setSessionFailed] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const progressAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    setTimeLeft(defaultDuration * 60);
    progressAnim.setValue(1);
  }, [defaultDuration]);

  useEffect(() => {
    if (isRunning && !sessionFailed) {
      intervalRef.current = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            clearInterval(intervalRef.current!);
            setIsRunning(false);
            handleSessionComplete();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [isRunning, sessionFailed]);

  useEffect(() => {
    if (isRunning) {
      Animated.timing(progressAnim, {
        toValue: timeLeft / totalSeconds,
        duration: 1000,
        useNativeDriver: false,
      }).start();
    }
  }, [timeLeft, isRunning]);

  useEffect(() => {
    if (!strictModeEnabled || !isRunning) return;
    const sub = AppState.addEventListener('change', (nextState) => {
      if (nextState !== 'active' && isRunning) {
        setIsRunning(false);
        setSessionFailed(true);
        if (intervalRef.current) clearInterval(intervalRef.current);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        Alert.alert('Concentration brisée !', 'Vous avez quitté l\'app pendant une session Focus Strict. La session a échoué.');
      }
    });
    return () => sub.remove();
  }, [strictModeEnabled, isRunning]);

  const handleSessionComplete = useCallback(() => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    const session = {
      id: `s_${Date.now()}`,
      date: new Date().toISOString().split('T')[0],
      startHour: new Date().getHours(),
      duration: defaultDuration,
      category: 'work' as const,
      completed: true,
      taskTitle: 'Session Pomodoro',
    };
    addSession(session);
    addFocusMinutes.mutate(defaultDuration);
    if (!isBreak) {
      setIsBreak(true);
      setTimeLeft(5 * 60);
    } else {
      setIsBreak(false);
      setTimeLeft(defaultDuration * 60);
    }
  }, [defaultDuration, isBreak, addSession, addFocusMinutes]);

  const toggleTimer = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    if (sessionFailed) {
      resetTimer();
      return;
    }
    setIsRunning(!isRunning);
  };

  const resetTimer = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setIsRunning(false);
    setSessionFailed(false);
    setIsBreak(false);
    setTimeLeft(defaultDuration * 60);
    progressAnim.setValue(1);
    if (intervalRef.current) clearInterval(intervalRef.current);
  };

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const circumference = 2 * Math.PI * 110;

  return (
    <View style={styles.pomodoroContainer}>
      <View style={styles.timerSection}>
        {isBreak && (
          <View style={[styles.breakBadge, { backgroundColor: isDark ? 'rgba(34, 197, 94, 0.15)' : 'rgba(34, 197, 94, 0.1)' }]}>
            <Text style={[styles.breakBadgeText, { color: colors.success }]}>Pause — 5 min</Text>
          </View>
        )}
        {sessionFailed && (
          <View style={[styles.breakBadge, { backgroundColor: isDark ? 'rgba(239, 68, 68, 0.15)' : 'rgba(239, 68, 68, 0.1)' }]}>
            <Text style={[styles.breakBadgeText, { color: colors.error }]}>Session échouée</Text>
          </View>
        )}

        <View style={styles.timerCircle}>
          <View style={[styles.timerBg, { borderColor: isDark ? 'rgba(45, 212, 191, 0.08)' : 'rgba(13, 148, 136, 0.06)' }]} />
          <Animated.View
            style={[
              styles.timerProgress,
              {
                borderColor: sessionFailed ? colors.error : (isBreak ? colors.success : colors.primary),
                borderRightColor: 'transparent',
                borderBottomColor: 'transparent',
                transform: [{ rotate: progressAnim.interpolate({ inputRange: [0, 1], outputRange: ['-90deg', '270deg'] }) }],
              },
            ]}
          />
          <View style={styles.timerCenter}>
            <Text style={[styles.timerText, { color: colors.text }]}>
              {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
            </Text>
            <Text style={[styles.timerLabel, { color: colors.textMuted }]}>
              {isBreak ? 'Pause' : `${defaultDuration} min`}
            </Text>
          </View>
        </View>

        <View style={styles.timerControls}>
          <TouchableOpacity style={[styles.resetBtn, { backgroundColor: colors.surface, borderColor: colors.cardBorder }]} onPress={resetTimer}>
            <RotateCcw size={22} color={colors.textSecondary} />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.playBtn, { backgroundColor: sessionFailed ? colors.error : (isBreak ? colors.success : colors.primary) }]}
            onPress={toggleTimer}
          >
            {isRunning ? <Pause size={28} color="#050B14" /> : <Play size={28} color="#050B14" />}
          </TouchableOpacity>
          <View style={{ width: 52 }} />
        </View>
      </View>

      <MusicPlayer activeSound={activeSound} isPlaying={isSoundPlaying} onToggle={toggleSound} isPremium={isPremium} />
    </View>
  );
}

function QuickTodoList({ colors, isDark }: { colors: ReturnType<typeof useTheme>['colors']; isDark: boolean }) {
  const { todos, addTodo, toggleTodo, removeTodo } = useApp();
  const [showInput, setShowInput] = useState(false);
  const [inputText, setInputText] = useState('');

  const handleAdd = () => {
    if (!inputText.trim()) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    addTodo(inputText.trim());
    setInputText('');
    setShowInput(false);
  };

  return (
    <View style={[styles.todoCard, { backgroundColor: colors.surface, borderColor: colors.cardBorder }]}>
      <View style={styles.todoHeader}>
        <Text style={[styles.todoTitle, { color: colors.text }]}>Tâches rapides</Text>
        <TouchableOpacity onPress={() => setShowInput(true)}>
          <Plus size={20} color={colors.primary} />
        </TouchableOpacity>
      </View>

      {showInput && (
        <View style={[styles.todoInputRow, { backgroundColor: colors.inputBg }]}>
          <TextInput
            style={[styles.todoInput, { color: colors.text }]}
            placeholder="Nouvelle tâche..."
            placeholderTextColor={colors.textMuted}
            value={inputText}
            onChangeText={setInputText}
            autoFocus
            onSubmitEditing={handleAdd}
            returnKeyType="done"
          />
          <TouchableOpacity style={[styles.todoAddBtn, { backgroundColor: colors.primary }]} onPress={handleAdd}>
            <Check size={16} color="#050B14" />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => { setShowInput(false); setInputText(''); }}>
            <X size={18} color={colors.textMuted} />
          </TouchableOpacity>
        </View>
      )}

      {todos.length === 0 && !showInput && (
        <TouchableOpacity style={[styles.emptyTodo, { borderColor: colors.glassBorder }]} onPress={() => setShowInput(true)}>
          <Plus size={16} color={colors.textMuted} />
          <Text style={[styles.emptyTodoText, { color: colors.textMuted }]}>Ajouter une tâche</Text>
        </TouchableOpacity>
      )}

      {todos.map((todo) => (
        <View key={todo.id} style={[styles.todoItem, { borderBottomColor: isDark ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.04)' }]}>
          <TouchableOpacity
            style={styles.todoCheckbox}
            onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); toggleTodo(todo.id); }}
          >
            <View style={[styles.checkCircle, { borderColor: todo.completed ? colors.success : colors.textMuted, backgroundColor: todo.completed ? colors.success : 'transparent' }]}>
              {todo.completed && <Check size={12} color="#FFFFFF" />}
            </View>
          </TouchableOpacity>
          <Text style={[styles.todoText, { color: todo.completed ? colors.textMuted : colors.text }, todo.completed && styles.todoTextDone]} numberOfLines={2}>{todo.title}</Text>
          <TouchableOpacity onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); removeTodo(todo.id); }} style={styles.todoDeleteBtn}>
            <Trash2 size={14} color={colors.textMuted} />
          </TouchableOpacity>
        </View>
      ))}
    </View>
  );
}

export default function FocusScreen() {
  const insets = useSafeAreaInsets();
  const { colors, isDark } = useTheme();
  const { focusTabMode, changeFocusTabMode, activeProjectId, setActiveProject } = useApp();

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar style={isDark ? 'light' : 'dark'} />

      <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Focus</Text>
      </View>

      <View style={[styles.modeSelector, { backgroundColor: colors.surface, borderColor: colors.cardBorder }]}>
        <TouchableOpacity
          style={[styles.modeTab, focusTabMode === 'coach' && { backgroundColor: colors.primary }]}
          onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); changeFocusTabMode('coach'); }}
        >
          <Brain size={16} color={focusTabMode === 'coach' ? '#050B14' : colors.textMuted} />
          <Text style={[styles.modeTabText, { color: focusTabMode === 'coach' ? '#050B14' : colors.textMuted }]}>Coach IA</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.modeTab, focusTabMode === 'pomodoro' && { backgroundColor: colors.primary }]}
          onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); changeFocusTabMode('pomodoro'); }}
        >
          <Timer size={16} color={focusTabMode === 'pomodoro' ? '#050B14' : colors.textMuted} />
          <Text style={[styles.modeTabText, { color: focusTabMode === 'pomodoro' ? '#050B14' : colors.textMuted }]}>Pomodoro</Text>
        </TouchableOpacity>
      </View>

      {activeProjectId && (
        <View style={[styles.projectBanner, { backgroundColor: isDark ? 'rgba(45, 212, 191, 0.06)' : 'rgba(13, 148, 136, 0.04)', borderColor: isDark ? 'rgba(45, 212, 191, 0.15)' : 'rgba(13, 148, 136, 0.1)' }]}>
          <Text style={[styles.projectBannerText, { color: colors.primary }]}>Mode Exécution — Projet actif</Text>
          <TouchableOpacity onPress={() => setActiveProject(null)}>
            <X size={18} color={colors.textMuted} />
          </TouchableOpacity>
        </View>
      )}

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {focusTabMode === 'coach' ? (
          <CoachMode colors={colors} isDark={isDark} />
        ) : (
          <PomodoroMode colors={colors} isDark={isDark} />
        )}

        <QuickTodoList colors={colors} isDark={isDark} />
        <View style={{ height: 120 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 24, paddingBottom: 8 },
  headerTitle: { fontSize: 32, fontWeight: '700' as const, letterSpacing: -0.5 },

  modeSelector: { flexDirection: 'row', marginHorizontal: 20, borderRadius: 14, padding: 4, marginBottom: 16, borderWidth: 1 },
  modeTab: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 10, borderRadius: 10 },
  modeTabText: { fontSize: 14, fontWeight: '600' as const },

  projectBanner: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginHorizontal: 20, marginBottom: 12, paddingHorizontal: 16, paddingVertical: 10, borderRadius: 12, borderWidth: 1 },
  projectBannerText: { fontSize: 13, fontWeight: '600' as const },

  scrollContent: { paddingHorizontal: 20 },

  coachContainer: { marginBottom: 20 },
  coachCard: { borderRadius: 20, padding: 20, borderWidth: 1 },
  coachHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 16 },
  coachIconWrap: { width: 40, height: 40, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  coachTitle: { fontSize: 17, fontWeight: '700' as const },
  coachSubtitle: { fontSize: 12, marginTop: 1 },

  inputRow: { flexDirection: 'row', alignItems: 'center', borderRadius: 14, paddingLeft: 16, paddingRight: 4, paddingVertical: 4 },
  coachInput: { flex: 1, fontSize: 15, paddingVertical: 10, fontWeight: '500' as const },
  decomposeBtn: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: 10 },
  decomposeBtnText: { fontSize: 13, fontWeight: '700' as const, color: '#050B14' },

  generatingRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 16 },
  generatingText: { fontSize: 13, fontWeight: '500' as const },
  dotsRow: { flexDirection: 'row', gap: 4 },
  loadingDot: { width: 6, height: 6, borderRadius: 3 },

  tasksResult: { marginTop: 16, gap: 10 },
  tasksResultTitle: { fontSize: 14, fontWeight: '600' as const, marginBottom: 4 },
  taskResultItem: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, padding: 14, borderRadius: 12, borderWidth: 1 },
  taskResultNum: { width: 24, height: 24, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  taskResultNumText: { fontSize: 12, fontWeight: '700' as const, color: '#050B14' },
  taskResultText: { flex: 1, fontSize: 14, lineHeight: 20, fontWeight: '600' as const },
  taskResultHeaderRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 },
  taskMethodText: { fontSize: 12, lineHeight: 17, fontWeight: '400' as const },
  durationPill: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  durationPillText: { fontSize: 11, fontWeight: '700' as const },

  pomodoroContainer: { marginBottom: 20, gap: 24 },
  timerSection: { alignItems: 'center', paddingTop: 10 },
  breakBadge: { paddingHorizontal: 16, paddingVertical: 6, borderRadius: 20, marginBottom: 16 },
  breakBadgeText: { fontSize: 13, fontWeight: '600' as const },
  timerCircle: { width: 240, height: 240, justifyContent: 'center', alignItems: 'center', marginBottom: 32 },
  timerBg: { position: 'absolute', width: 240, height: 240, borderRadius: 120, borderWidth: 6 },
  timerProgress: { position: 'absolute', width: 240, height: 240, borderRadius: 120, borderWidth: 6 },
  timerCenter: { alignItems: 'center' },
  timerText: { fontSize: 52, fontWeight: '200' as const, letterSpacing: 2 },
  timerLabel: { fontSize: 14, fontWeight: '500' as const, marginTop: 4 },
  timerControls: { flexDirection: 'row', alignItems: 'center', gap: 24 },
  resetBtn: { width: 52, height: 52, borderRadius: 26, justifyContent: 'center', alignItems: 'center', borderWidth: 1 },
  playBtn: { width: 72, height: 72, borderRadius: 36, justifyContent: 'center', alignItems: 'center' },

  todoCard: { borderRadius: 20, padding: 20, borderWidth: 1, marginBottom: 16 },
  todoHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 },
  todoTitle: { fontSize: 17, fontWeight: '600' as const },
  todoInputRow: { flexDirection: 'row', alignItems: 'center', gap: 8, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 6, marginBottom: 12 },
  todoInput: { flex: 1, fontSize: 14, paddingVertical: 8, fontWeight: '500' as const },
  todoAddBtn: { width: 30, height: 30, borderRadius: 8, justifyContent: 'center', alignItems: 'center' },
  emptyTodo: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 14, borderRadius: 12, borderWidth: 1, borderStyle: 'dashed' as const },
  emptyTodoText: { fontSize: 13, fontWeight: '500' as const },
  todoItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, gap: 12, borderBottomWidth: 1 },
  todoCheckbox: { padding: 2 },
  checkCircle: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, justifyContent: 'center', alignItems: 'center' },
  todoText: { flex: 1, fontSize: 14, lineHeight: 20 },
  todoTextDone: { textDecorationLine: 'line-through' as const },
  todoDeleteBtn: { padding: 6 },
});
