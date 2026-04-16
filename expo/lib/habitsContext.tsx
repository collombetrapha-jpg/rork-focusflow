import createContextHook from '@nkzw/create-context-hook';
import { useState, useEffect, useCallback, useMemo } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface Habit {
  id: string;
  title: string;
  icon: string;
  color: string;
  duration: number;
  timeOfDay: 'morning' | 'afternoon' | 'evening' | 'anytime';
  createdAt: string;
}

export interface HabitCompletion {
  habitId: string;
  date: string;
  completedAt: string;
}

export interface OnboardingAnswers {
  distraction: string;
  rhythm: string;
  mentalLoad: string;
  wakeTime: string;
  ambitionMinutes: string;
  priorityProject: string;
  acquisition: string;
}

const KEYS = {
  HABITS: 'focusflow_habits_v2',
  COMPLETIONS: 'focusflow_completions_v2',
  STREAK: 'focusflow_streak_v2',
  ONBOARDING_ANSWERS: 'focusflow_onboarding_answers_v2',
};

const DEFAULT_HABITS: Habit[] = [
  { id: 'h1', title: 'Session de Focus', icon: '🎯', color: '#2DD4BF', duration: 25, timeOfDay: 'morning', createdAt: new Date().toISOString() },
];

function getTodayStr(): string {
  return new Date().toISOString().split('T')[0];
}

export const [HabitsProvider, useHabits] = createContextHook(() => {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [completions, setCompletions] = useState<HabitCompletion[]>([]);
  const [currentStreak, setCurrentStreak] = useState(0);
  const [showStreakPopup, setShowStreakPopup] = useState(false);
  const [onboardingAnswers, setOnboardingAnswers] = useState<OnboardingAnswers | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const [storedHabits, storedCompletions, storedStreak, storedAnswers] = await Promise.all([
          AsyncStorage.getItem(KEYS.HABITS),
          AsyncStorage.getItem(KEYS.COMPLETIONS),
          AsyncStorage.getItem(KEYS.STREAK),
          AsyncStorage.getItem(KEYS.ONBOARDING_ANSWERS),
        ]);

        if (storedHabits) {
          setHabits(JSON.parse(storedHabits));
        } else {
          setHabits(DEFAULT_HABITS);
          await AsyncStorage.setItem(KEYS.HABITS, JSON.stringify(DEFAULT_HABITS));
        }

        if (storedCompletions) setCompletions(JSON.parse(storedCompletions));
        if (storedStreak) setCurrentStreak(parseInt(storedStreak, 10));
        if (storedAnswers) setOnboardingAnswers(JSON.parse(storedAnswers));
      } catch (e) {
        console.log('Error loading habits:', e);
        setHabits(DEFAULT_HABITS);
      } finally {
        setIsLoaded(true);
      }
    };
    load();
  }, []);

  const saveOnboardingAnswers = useCallback(async (answers: OnboardingAnswers) => {
    setOnboardingAnswers(answers);
    await AsyncStorage.setItem(KEYS.ONBOARDING_ANSWERS, JSON.stringify(answers));
  }, []);

  const addHabit = useCallback(async (habit: Omit<Habit, 'id' | 'createdAt'>) => {
    const newHabit: Habit = { ...habit, id: `h_${Date.now()}`, createdAt: new Date().toISOString() };
    const updated = [...habits, newHabit];
    setHabits(updated);
    await AsyncStorage.setItem(KEYS.HABITS, JSON.stringify(updated));
    return newHabit;
  }, [habits]);

  const removeHabit = useCallback(async (id: string) => {
    const updated = habits.filter(h => h.id !== id);
    setHabits(updated);
    await AsyncStorage.setItem(KEYS.HABITS, JSON.stringify(updated));
  }, [habits]);

  const completeHabit = useCallback(async (habitId: string) => {
    const today = getTodayStr();
    const alreadyDone = completions.some(c => c.habitId === habitId && c.date === today);
    if (alreadyDone) return false;

    const newCompletion: HabitCompletion = { habitId, date: today, completedAt: new Date().toISOString() };
    const updated = [...completions, newCompletion];
    setCompletions(updated);
    await AsyncStorage.setItem(KEYS.COMPLETIONS, JSON.stringify(updated));

    const todayCompletions = updated.filter(c => c.date === today);
    const allDone = habits.every(h => todayCompletions.some(c => c.habitId === h.id));

    if (allDone && habits.length > 0) {
      const newStreak = currentStreak + 1;
      setCurrentStreak(newStreak);
      await AsyncStorage.setItem(KEYS.STREAK, newStreak.toString());
      setShowStreakPopup(true);
    }

    return true;
  }, [completions, habits, currentStreak]);

  const isHabitCompletedToday = useCallback((habitId: string) => {
    const today = getTodayStr();
    return completions.some(c => c.habitId === habitId && c.date === today);
  }, [completions]);

  const dismissStreakPopup = useCallback(() => {
    setShowStreakPopup(false);
  }, []);

  const todayProgress = useMemo(() => {
    const today = getTodayStr();
    const todayCompletions = completions.filter(c => c.date === today);
    return {
      completed: todayCompletions.length,
      total: habits.length,
      percentage: habits.length > 0 ? Math.round((todayCompletions.length / habits.length) * 100) : 0,
    };
  }, [completions, habits]);

  const weekDays = useMemo(() => {
    const days: Array<{ date: string; dayName: string; dayNum: number; isToday: boolean }> = [];
    const now = new Date();
    for (let i = -3; i <= 3; i++) {
      const d = new Date(now);
      d.setDate(d.getDate() + i);
      const dayNames = ['DI', 'LU', 'MA', 'ME', 'JE', 'VE', 'SA'];
      days.push({ date: d.toISOString().split('T')[0], dayName: dayNames[d.getDay()], dayNum: d.getDate(), isToday: i === 0 });
    }
    return days;
  }, []);

  return {
    habits, completions, currentStreak, showStreakPopup, onboardingAnswers, isLoaded,
    addHabit, removeHabit, completeHabit, isHabitCompletedToday, dismissStreakPopup,
    saveOnboardingAnswers, todayProgress, weekDays,
  };
});
