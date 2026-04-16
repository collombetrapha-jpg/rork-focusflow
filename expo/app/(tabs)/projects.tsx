import React, { useState, useCallback } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
} from 'react-native';
import { Plus, Folder, Clock, CheckCircle2, Trash2, Play, ChevronRight } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { router } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { useTheme } from '@/lib/themeContext';
import { useApp } from '@/lib/appContext';
import WeeklyTodo from '@/components/WeeklyTodo';

interface Task {
  id: string;
  title: string;
  duration: number;
  completed: boolean;
}

interface Project {
  id: string;
  title: string;
  description: string;
  tasks: Task[];
  createdAt: string;
  color: string;
}

const PROJECT_COLORS = ['#2DD4BF', '#818CF8', '#F59E0B', '#F472B6', '#22C55E', '#60A5FA'];

const INITIAL_PROJECTS: Project[] = [
  {
    id: '1',
    title: 'Rapport de stage',
    description: 'Rédiger le rapport de fin de stage',
    createdAt: '2026-04-15',
    color: '#2DD4BF',
    tasks: [
      { id: 't1', title: 'Introduction', duration: 20, completed: true },
      { id: 't2', title: 'Partie 1: Contexte', duration: 25, completed: false },
      { id: 't3', title: 'Partie 2: Missions', duration: 25, completed: false },
      { id: 't4', title: 'Conclusion', duration: 20, completed: false },
    ],
  },
  {
    id: '2',
    title: 'Apprentissage React',
    description: 'Maîtriser les hooks avancés',
    createdAt: '2026-04-14',
    color: '#818CF8',
    tasks: [
      { id: 't5', title: 'useEffect approfondi', duration: 20, completed: true },
      { id: 't6', title: 'useMemo et useCallback', duration: 20, completed: true },
      { id: 't7', title: 'Custom hooks', duration: 25, completed: false },
    ],
  },
  {
    id: '3',
    title: 'Design Portfolio',
    description: 'Créer mon portfolio en ligne',
    createdAt: '2026-04-12',
    color: '#F472B6',
    tasks: [
      { id: 't8', title: 'Maquette Figma', duration: 30, completed: true },
      { id: 't9', title: 'Intégration HTML/CSS', duration: 40, completed: false },
      { id: 't10', title: 'Hébergement', duration: 15, completed: false },
    ],
  },
];

export default function ProjectsScreen() {
  const insets = useSafeAreaInsets();
  const { colors, isDark } = useTheme();
  const { weeklyGoals, addWeeklyGoal, toggleWeeklyGoal, removeWeeklyGoal, setActiveProject, changeFocusTabMode } = useApp();
  const [projects, setProjects] = useState<Project[]>(INITIAL_PROJECTS);
  const [showNewProject, setShowNewProject] = useState(false);
  const [newProjectTitle, setNewProjectTitle] = useState('');
  const [expandedProject, setExpandedProject] = useState<string | null>(null);

  const completedTasksCount = (project: Project) => project.tasks.filter(t => t.completed).length;
  const totalDuration = (project: Project) => project.tasks.reduce((acc, t) => acc + t.duration, 0);
  const progressPercent = (project: Project) => project.tasks.length > 0 ? (completedTasksCount(project) / project.tasks.length) * 100 : 0;

  const createProject = () => {
    if (!newProjectTitle.trim()) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const color = PROJECT_COLORS[projects.length % PROJECT_COLORS.length];
    const newProject: Project = {
      id: Date.now().toString(),
      title: newProjectTitle,
      description: '',
      tasks: [],
      createdAt: new Date().toISOString().split('T')[0],
      color,
    };
    setProjects([newProject, ...projects]);
    setNewProjectTitle('');
    setShowNewProject(false);
  };

  const deleteProject = (id: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setProjects(projects.filter(p => p.id !== id));
  };

  const toggleTask = (projectId: string, taskId: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setProjects(projects.map(p => {
      if (p.id !== projectId) return p;
      return { ...p, tasks: p.tasks.map(t => t.id === taskId ? { ...t, completed: !t.completed } : t) };
    }));
  };

  const activateProject = useCallback((projectId: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setActiveProject(projectId);
    changeFocusTabMode('pomodoro');
    router.push('/(tabs)/');
  }, [setActiveProject, changeFocusTabMode]);

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingTop: insets.top }]}>
      <StatusBar style={colors.statusBar} />
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={[styles.headerTitle, { color: colors.text }]}>Projets</Text>
          <Text style={[styles.headerSubtitle, { color: colors.textSecondary }]}>{projects.length} projets actifs</Text>
        </View>

        <WeeklyTodo goals={weeklyGoals} onAdd={addWeeklyGoal} onToggle={toggleWeeklyGoal} onRemove={removeWeeklyGoal} />
        <View style={styles.sectionSpacer} />

        <TouchableOpacity
          style={[styles.addButton, { backgroundColor: colors.surface, borderColor: colors.glassBorder }]}
          onPress={() => setShowNewProject(true)}
        >
          <Plus size={22} color={colors.primary} />
          <Text style={[styles.addButtonText, { color: colors.primary }]}>Nouveau projet</Text>
        </TouchableOpacity>

        {showNewProject && (
          <View style={[styles.newProjectCard, { backgroundColor: colors.surface, borderColor: colors.cardBorder }]}>
            <TextInput
              style={[styles.newProjectInput, { color: colors.text, borderBottomColor: colors.cardBorder }]}
              placeholder="Nom du projet..."
              placeholderTextColor={colors.textMuted}
              value={newProjectTitle}
              onChangeText={setNewProjectTitle}
              autoFocus
              onSubmitEditing={createProject}
            />
            <View style={styles.newProjectActions}>
              <TouchableOpacity style={styles.cancelButton} onPress={() => setShowNewProject(false)}>
                <Text style={[styles.cancelButtonText, { color: colors.textSecondary }]}>Annuler</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.createButton, { backgroundColor: colors.primary }]} onPress={createProject}>
                <Text style={styles.createButtonText}>Créer</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        <View style={styles.projectsList}>
          {projects.map((project) => {
            const isExpanded = expandedProject === project.id;
            const progress = progressPercent(project);
            return (
              <View key={project.id} style={[styles.projectCard, { backgroundColor: colors.surface, borderColor: colors.cardBorder }]}>
                <TouchableOpacity
                  style={styles.projectHeader}
                  onPress={() => setExpandedProject(isExpanded ? null : project.id)}
                  activeOpacity={0.7}
                >
                  <View style={[styles.projectIcon, { backgroundColor: `${project.color}18` }]}>
                    <Folder size={20} color={project.color} />
                  </View>
                  <View style={styles.projectTitleSection}>
                    <Text style={[styles.projectTitle, { color: colors.text }]}>{project.title}</Text>
                    <View style={styles.projectMeta}>
                      <CheckCircle2 size={12} color={colors.textMuted} />
                      <Text style={[styles.metaText, { color: colors.textMuted }]}>{completedTasksCount(project)}/{project.tasks.length}</Text>
                      <Clock size={12} color={colors.textMuted} />
                      <Text style={[styles.metaText, { color: colors.textMuted }]}>{totalDuration(project)}m</Text>
                    </View>
                  </View>
                  <ChevronRight size={18} color={colors.textMuted} style={isExpanded ? { transform: [{ rotate: '90deg' }] } : undefined} />
                </TouchableOpacity>

                <View style={[styles.progressBar, { backgroundColor: isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.04)' }]}>
                  <View style={[styles.progressFill, { backgroundColor: project.color, width: `${progress}%` }]} />
                </View>

                {isExpanded && (
                  <View style={styles.expandedContent}>
                    {project.tasks.map((task) => (
                      <TouchableOpacity
                        key={task.id}
                        style={[styles.taskItem, { borderBottomColor: isDark ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.04)' }]}
                        onPress={() => toggleTask(project.id, task.id)}
                      >
                        <View style={[styles.taskCheck, { borderColor: task.completed ? colors.success : colors.textMuted, backgroundColor: task.completed ? colors.success : 'transparent' }]}>
                          {task.completed && <CheckCircle2 size={12} color="#FFFFFF" />}
                        </View>
                        <Text style={[styles.taskTitle, { color: task.completed ? colors.textMuted : colors.text }, task.completed && styles.taskTitleDone]}>{task.title}</Text>
                        <Text style={[styles.taskDuration, { color: colors.textMuted }]}>{task.duration}m</Text>
                      </TouchableOpacity>
                    ))}

                    <View style={styles.projectActions}>
                      <TouchableOpacity
                        style={[styles.focusBtn, { backgroundColor: project.color }]}
                        onPress={() => activateProject(project.id)}
                      >
                        <Play size={16} color="#050B14" />
                        <Text style={styles.focusBtnText}>Lancer le Focus</Text>
                      </TouchableOpacity>
                      <TouchableOpacity style={[styles.deleteBtn, { backgroundColor: isDark ? 'rgba(239,68,68,0.1)' : 'rgba(239,68,68,0.06)' }]} onPress={() => deleteProject(project.id)}>
                        <Trash2 size={16} color={colors.error} />
                      </TouchableOpacity>
                    </View>
                  </View>
                )}
              </View>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollView: { flex: 1 },
  scrollContent: { paddingHorizontal: 20, paddingBottom: 120 },
  header: { marginTop: 20, marginBottom: 24 },
  headerTitle: { fontSize: 32, fontWeight: '700' as const, letterSpacing: -0.5 },
  headerSubtitle: { fontSize: 15, marginTop: 4 },
  sectionSpacer: { height: 20 },
  addButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 14, gap: 10, borderWidth: 1, borderRadius: 16, marginBottom: 20 },
  addButtonText: { fontSize: 15, fontWeight: '600' as const },
  newProjectCard: { borderRadius: 16, padding: 16, marginBottom: 20, borderWidth: 1 },
  newProjectInput: { fontSize: 16, paddingVertical: 12, borderBottomWidth: 1, marginBottom: 16 },
  newProjectActions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 12 },
  cancelButton: { paddingVertical: 8, paddingHorizontal: 16 },
  cancelButtonText: { fontSize: 14, fontWeight: '500' as const },
  createButton: { paddingVertical: 8, paddingHorizontal: 20, borderRadius: 8 },
  createButtonText: { color: '#050B14', fontSize: 14, fontWeight: '600' as const },
  projectsList: { gap: 12 },
  projectCard: { borderWidth: 1, borderRadius: 20, overflow: 'hidden' },
  projectHeader: { flexDirection: 'row', alignItems: 'center', padding: 18 },
  projectIcon: { width: 44, height: 44, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  projectTitleSection: { flex: 1, marginLeft: 14 },
  projectTitle: { fontSize: 16, fontWeight: '600' as const },
  projectMeta: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 },
  metaText: { fontSize: 12 },
  progressBar: { height: 4, marginHorizontal: 18, borderRadius: 2, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 2 },
  expandedContent: { padding: 18, paddingTop: 14 },
  taskItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, gap: 12, borderBottomWidth: 1 },
  taskCheck: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, justifyContent: 'center', alignItems: 'center' },
  taskTitle: { flex: 1, fontSize: 14, fontWeight: '500' as const },
  taskTitleDone: { textDecorationLine: 'line-through' as const },
  taskDuration: { fontSize: 12, fontWeight: '500' as const },
  projectActions: { flexDirection: 'row', gap: 10, marginTop: 16 },
  focusBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 12, borderRadius: 12 },
  focusBtnText: { fontSize: 14, fontWeight: '700' as const, color: '#050B14' },
  deleteBtn: { width: 44, height: 44, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
});
