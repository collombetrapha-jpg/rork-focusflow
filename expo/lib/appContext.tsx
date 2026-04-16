import createContextHook from '@nkzw/create-context-hook';
import { useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { FocusSession, WeeklyGoal, AmbientSoundId } from '@/mocks/sessionHistory';
import { MOCK_SESSIONS, MOCK_WEEKLY_GOALS } from '@/mocks/sessionHistory';

const KEYS = {
  IS_PREMIUM: 'focusflow_is_premium',
  HAS_SEEN_ONBOARDING: 'focusflow_has_seen_onboarding',
  STRICT_MODE: 'focusflow_strict_mode',
  SESSIONS: 'focusflow_sessions_v2',
  WEEKLY_GOALS: 'focusflow_weekly_goals',
  ACTIVE_SOUND: 'focusflow_active_sound',
  FOCUS_METHOD: 'focusflow_focus_method',
  JOINED_CHALLENGES: 'focusflow_joined_challenges',
  ENROLLED_PROGRAMS: 'focusflow_enrolled_programs',
  NOTIFICATIONS_ENABLED: 'focusflow_notifications_enabled',
  SCREEN_TIME_SYNC: 'focusflow_screen_time_sync',
  CALENDAR_SYNC: 'focusflow_calendar_sync',
  DEFAULT_DURATION: 'focusflow_default_duration',
  USERNAME: 'focusflow_username',
  SOUNDS_ENABLED: 'focusflow_sounds_enabled',
  ACTIVE_PROJECT_ID: 'focusflow_active_project_id',
  FOCUS_TAB_MODE: 'focusflow_focus_tab_mode',
  TODOS: 'focusflow_todos',
};

export type FocusMethod = 'free' | 'pomodoro';
export type FocusTabMode = 'coach' | 'pomodoro';

export interface TodoItem {
  id: string;
  title: string;
  completed: boolean;
}

export const [AppProvider, useApp] = createContextHook(() => {
  const [isPremium, setIsPremium] = useState(false);
  const [hasSeenOnboarding, setHasSeenOnboarding] = useState<boolean | null>(null);
  const [strictModeEnabled, setStrictModeEnabled] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const [sessions, setSessions] = useState<FocusSession[]>([]);
  const [weeklyGoals, setWeeklyGoals] = useState<WeeklyGoal[]>([]);
  const [activeSound, setActiveSound] = useState<AmbientSoundId | null>(null);
  const [isSoundPlaying, setIsSoundPlaying] = useState(false);
  const [focusMethod, setFocusMethod] = useState<FocusMethod>('free');
  const [joinedChallenges, setJoinedChallenges] = useState<string[]>([]);
  const [enrolledPrograms, setEnrolledPrograms] = useState<string[]>([]);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [screenTimeSync, setScreenTimeSync] = useState(false);
  const [calendarSync, setCalendarSync] = useState(false);
  const [defaultDuration, setDefaultDuration] = useState(25);
  const [username, setUsername] = useState('Utilisateur Focus');
  const [soundsEnabled, setSoundsEnabled] = useState(true);
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);
  const [focusTabMode, setFocusTabMode] = useState<FocusTabMode>('coach');
  const [todos, setTodos] = useState<TodoItem[]>([]);

  useEffect(() => {
    const load = async () => {
      try {
        const results = await Promise.all([
          AsyncStorage.getItem(KEYS.IS_PREMIUM),
          AsyncStorage.getItem(KEYS.HAS_SEEN_ONBOARDING),
          AsyncStorage.getItem(KEYS.STRICT_MODE),
          AsyncStorage.getItem(KEYS.SESSIONS),
          AsyncStorage.getItem(KEYS.WEEKLY_GOALS),
          AsyncStorage.getItem(KEYS.FOCUS_METHOD),
          AsyncStorage.getItem(KEYS.JOINED_CHALLENGES),
          AsyncStorage.getItem(KEYS.ENROLLED_PROGRAMS),
          AsyncStorage.getItem(KEYS.NOTIFICATIONS_ENABLED),
          AsyncStorage.getItem(KEYS.SCREEN_TIME_SYNC),
          AsyncStorage.getItem(KEYS.CALENDAR_SYNC),
          AsyncStorage.getItem(KEYS.DEFAULT_DURATION),
          AsyncStorage.getItem(KEYS.USERNAME),
          AsyncStorage.getItem(KEYS.SOUNDS_ENABLED),
          AsyncStorage.getItem(KEYS.ACTIVE_PROJECT_ID),
          AsyncStorage.getItem(KEYS.FOCUS_TAB_MODE),
          AsyncStorage.getItem(KEYS.TODOS),
        ]);

        const [premium, onboarding, strict, storedSessions, storedGoals, storedMethod, storedChallenges, storedPrograms, storedNotifs, storedScreenSync, storedCalSync, storedDuration, storedUsername, storedSounds, storedProjectId, storedTabMode, storedTodos] = results;

        setIsPremium(premium === 'true');
        setHasSeenOnboarding(onboarding === 'true');
        setStrictModeEnabled(strict === 'true');
        setNotificationsEnabled(storedNotifs !== 'false');
        setScreenTimeSync(storedScreenSync === 'true');
        setCalendarSync(storedCalSync === 'true');
        setSoundsEnabled(storedSounds !== 'false');

        if (storedDuration) setDefaultDuration(parseInt(storedDuration, 10));
        if (storedUsername) setUsername(storedUsername);
        if (storedProjectId) setActiveProjectId(storedProjectId);
        if (storedTabMode === 'coach' || storedTabMode === 'pomodoro') setFocusTabMode(storedTabMode);
        if (storedTodos) setTodos(JSON.parse(storedTodos));

        if (storedSessions) {
          setSessions(JSON.parse(storedSessions));
        } else {
          setSessions(MOCK_SESSIONS);
          await AsyncStorage.setItem(KEYS.SESSIONS, JSON.stringify(MOCK_SESSIONS));
        }

        if (storedGoals) {
          setWeeklyGoals(JSON.parse(storedGoals));
        } else {
          setWeeklyGoals(MOCK_WEEKLY_GOALS);
          await AsyncStorage.setItem(KEYS.WEEKLY_GOALS, JSON.stringify(MOCK_WEEKLY_GOALS));
        }

        if (storedMethod) setFocusMethod(storedMethod as FocusMethod);
        if (storedChallenges) setJoinedChallenges(JSON.parse(storedChallenges));
        if (storedPrograms) setEnrolledPrograms(JSON.parse(storedPrograms));
      } catch (e) {
        console.log('Error loading app state:', e);
        setHasSeenOnboarding(false);
        setSessions(MOCK_SESSIONS);
        setWeeklyGoals(MOCK_WEEKLY_GOALS);
      } finally {
        setIsLoaded(true);
      }
    };
    load();
  }, []);

  const activatePremium = useCallback(async () => {
    setIsPremium(true);
    await AsyncStorage.setItem(KEYS.IS_PREMIUM, 'true');
  }, []);

  const completeOnboarding = useCallback(async () => {
    setHasSeenOnboarding(true);
    await AsyncStorage.setItem(KEYS.HAS_SEEN_ONBOARDING, 'true');
  }, []);

  const toggleStrictMode = useCallback(async (value: boolean) => {
    setStrictModeEnabled(value);
    await AsyncStorage.setItem(KEYS.STRICT_MODE, value.toString());
  }, []);

  const addSession = useCallback(async (session: FocusSession) => {
    const updated = [session, ...sessions];
    setSessions(updated);
    await AsyncStorage.setItem(KEYS.SESSIONS, JSON.stringify(updated));
  }, [sessions]);

  const addWeeklyGoal = useCallback(async (title: string) => {
    const newGoal: WeeklyGoal = { id: `wg_${Date.now()}`, title, completed: false };
    const updated = [...weeklyGoals, newGoal];
    setWeeklyGoals(updated);
    await AsyncStorage.setItem(KEYS.WEEKLY_GOALS, JSON.stringify(updated));
  }, [weeklyGoals]);

  const toggleWeeklyGoal = useCallback(async (id: string) => {
    const updated = weeklyGoals.map(g => g.id === id ? { ...g, completed: !g.completed } : g);
    setWeeklyGoals(updated);
    await AsyncStorage.setItem(KEYS.WEEKLY_GOALS, JSON.stringify(updated));
  }, [weeklyGoals]);

  const removeWeeklyGoal = useCallback(async (id: string) => {
    const updated = weeklyGoals.filter(g => g.id !== id);
    setWeeklyGoals(updated);
    await AsyncStorage.setItem(KEYS.WEEKLY_GOALS, JSON.stringify(updated));
  }, [weeklyGoals]);

  const toggleSound = useCallback((soundId: AmbientSoundId) => {
    if (activeSound === soundId && isSoundPlaying) {
      setIsSoundPlaying(false);
      setActiveSound(null);
    } else {
      setActiveSound(soundId);
      setIsSoundPlaying(true);
    }
  }, [activeSound, isSoundPlaying]);

  const stopSound = useCallback(() => {
    setIsSoundPlaying(false);
    setActiveSound(null);
  }, []);

  const changeFocusMethod = useCallback(async (method: FocusMethod) => {
    setFocusMethod(method);
    await AsyncStorage.setItem(KEYS.FOCUS_METHOD, method);
  }, []);

  const joinChallenge = useCallback(async (challengeId: string) => {
    if (joinedChallenges.includes(challengeId)) return;
    const updated = [...joinedChallenges, challengeId];
    setJoinedChallenges(updated);
    await AsyncStorage.setItem(KEYS.JOINED_CHALLENGES, JSON.stringify(updated));
  }, [joinedChallenges]);

  const enrollProgram = useCallback(async (programId: string) => {
    if (enrolledPrograms.includes(programId)) return;
    const updated = [...enrolledPrograms, programId];
    setEnrolledPrograms(updated);
    await AsyncStorage.setItem(KEYS.ENROLLED_PROGRAMS, JSON.stringify(updated));
  }, [enrolledPrograms]);

  const toggleNotifications = useCallback(async (value: boolean) => {
    setNotificationsEnabled(value);
    await AsyncStorage.setItem(KEYS.NOTIFICATIONS_ENABLED, value.toString());
  }, []);

  const toggleScreenTimeSync = useCallback(async (value: boolean) => {
    setScreenTimeSync(value);
    await AsyncStorage.setItem(KEYS.SCREEN_TIME_SYNC, value.toString());
  }, []);

  const toggleCalendarSync = useCallback(async (value: boolean) => {
    setCalendarSync(value);
    await AsyncStorage.setItem(KEYS.CALENDAR_SYNC, value.toString());
  }, []);

  const changeDefaultDuration = useCallback(async (duration: number) => {
    setDefaultDuration(duration);
    await AsyncStorage.setItem(KEYS.DEFAULT_DURATION, duration.toString());
  }, []);

  const changeUsername = useCallback(async (name: string) => {
    setUsername(name);
    await AsyncStorage.setItem(KEYS.USERNAME, name);
  }, []);

  const toggleSounds = useCallback(async (value: boolean) => {
    setSoundsEnabled(value);
    await AsyncStorage.setItem(KEYS.SOUNDS_ENABLED, value.toString());
  }, []);

  const setActiveProject = useCallback(async (projectId: string | null) => {
    setActiveProjectId(projectId);
    if (projectId) {
      await AsyncStorage.setItem(KEYS.ACTIVE_PROJECT_ID, projectId);
    } else {
      await AsyncStorage.removeItem(KEYS.ACTIVE_PROJECT_ID);
    }
  }, []);

  const changeFocusTabMode = useCallback(async (mode: FocusTabMode) => {
    setFocusTabMode(mode);
    await AsyncStorage.setItem(KEYS.FOCUS_TAB_MODE, mode);
  }, []);

  const addTodo = useCallback(async (title: string) => {
    const newTodo: TodoItem = { id: `todo_${Date.now()}`, title, completed: false };
    const updated = [...todos, newTodo];
    setTodos(updated);
    await AsyncStorage.setItem(KEYS.TODOS, JSON.stringify(updated));
  }, [todos]);

  const toggleTodo = useCallback(async (id: string) => {
    const updated = todos.map(t => t.id === id ? { ...t, completed: !t.completed } : t);
    setTodos(updated);
    await AsyncStorage.setItem(KEYS.TODOS, JSON.stringify(updated));
  }, [todos]);

  const removeTodo = useCallback(async (id: string) => {
    const updated = todos.filter(t => t.id !== id);
    setTodos(updated);
    await AsyncStorage.setItem(KEYS.TODOS, JSON.stringify(updated));
  }, [todos]);

  return {
    isPremium,
    hasSeenOnboarding,
    strictModeEnabled,
    isLoaded,
    activatePremium,
    completeOnboarding,
    toggleStrictMode,
    sessions,
    addSession,
    weeklyGoals,
    addWeeklyGoal,
    toggleWeeklyGoal,
    removeWeeklyGoal,
    activeSound,
    isSoundPlaying,
    toggleSound,
    stopSound,
    focusMethod,
    changeFocusMethod,
    joinedChallenges,
    joinChallenge,
    enrolledPrograms,
    enrollProgram,
    notificationsEnabled,
    toggleNotifications,
    screenTimeSync,
    toggleScreenTimeSync,
    calendarSync,
    toggleCalendarSync,
    defaultDuration,
    changeDefaultDuration,
    username,
    changeUsername,
    soundsEnabled,
    toggleSounds,
    activeProjectId,
    setActiveProject,
    focusTabMode,
    changeFocusTabMode,
    todos,
    addTodo,
    toggleTodo,
    removeTodo,
  };
});
