// Context pour les fonctionnalités sociales - Mode Mock Data Local
import createContextHook from '@nkzw/create-context-hook';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type {
  User,
  Friend,
  LeaderboardEntry,
  FriendRequest,
  UserStatus,
  Badge,
} from '@/types/social';
import { checkBadgesUnlocked } from '@/lib/badges';
import { getCurrentWeekId } from '@/types/social';

// ============ MOCK DATA - UTILISATEURS FICTIFS ============

const MOCK_AVATARS = [
  'https://i.pravatar.cc/150?img=11',
  'https://i.pravatar.cc/150?img=5',
  'https://i.pravatar.cc/150?img=9',
  'https://i.pravatar.cc/150?img=3',
  'https://i.pravatar.cc/150?img=12',
  'https://i.pravatar.cc/150?img=8',
];

const MOCK_USERS: User[] = [
  {
    id: 'user_1',
    username: 'sarah_focus',
    displayName: 'Sarah Chen',
    avatar: MOCK_AVATARS[0],
    email: 'sarah@example.com',
    createdAt: new Date('2026-01-15'),
    updatedAt: new Date(),
    uniqueCode: 'SARAH1',
    status: 'focus',
    currentTask: 'Rédaction de rapport',
    stats: {
      totalFocusMinutes: 1240,
      totalSessions: 78,
      currentStreak: 12,
      longestStreak: 15,
      weeklyFocusMinutes: 320,
      lastWeekReset: new Date(),
      badges: [],
    },
  },
  {
    id: 'user_2',
    username: 'marc_dev',
    displayName: 'Marc Dubois',
    avatar: MOCK_AVATARS[1],
    email: 'marc@example.com',
    createdAt: new Date('2026-02-01'),
    updatedAt: new Date(),
    uniqueCode: 'MARCD2',
    status: 'free',
    stats: {
      totalFocusMinutes: 890,
      totalSessions: 52,
      currentStreak: 5,
      longestStreak: 8,
      weeklyFocusMinutes: 245,
      lastWeekReset: new Date(),
      badges: [],
    },
  },
  {
    id: 'user_3',
    username: 'emma_productive',
    displayName: 'Emma Laurent',
    avatar: MOCK_AVATARS[2],
    email: 'emma@example.com',
    createdAt: new Date('2026-01-20'),
    updatedAt: new Date(),
    uniqueCode: 'EMMAL3',
    status: 'focus',
    currentTask: 'Analyse de données',
    stats: {
      totalFocusMinutes: 1560,
      totalSessions: 95,
      currentStreak: 21,
      longestStreak: 21,
      weeklyFocusMinutes: 410,
      lastWeekReset: new Date(),
      badges: [],
    },
  },
  {
    id: 'user_4',
    username: 'lucas_study',
    displayName: 'Lucas Martin',
    avatar: MOCK_AVATARS[3],
    email: 'lucas@example.com',
    createdAt: new Date('2026-03-01'),
    updatedAt: new Date(),
    uniqueCode: 'LUCASM',
    status: 'free',
    stats: {
      totalFocusMinutes: 450,
      totalSessions: 28,
      currentStreak: 3,
      longestStreak: 5,
      weeklyFocusMinutes: 120,
      lastWeekReset: new Date(),
      badges: [],
    },
  },
  {
    id: 'user_5',
    username: 'zoe_creator',
    displayName: 'Zoé Bernard',
    avatar: MOCK_AVATARS[4],
    email: 'zoe@example.com',
    createdAt: new Date('2026-02-15'),
    updatedAt: new Date(),
    uniqueCode: 'ZOEB5',
    status: 'focus',
    currentTask: 'Design UI',
    stats: {
      totalFocusMinutes: 720,
      totalSessions: 45,
      currentStreak: 7,
      longestStreak: 10,
      weeklyFocusMinutes: 185,
      lastWeekReset: new Date(),
      badges: [],
    },
  },
  {
    id: 'user_6',
    username: 'thomas_deep',
    displayName: 'Thomas Petit',
    avatar: MOCK_AVATARS[5],
    email: 'thomas@example.com',
    createdAt: new Date('2026-01-10'),
    updatedAt: new Date(),
    uniqueCode: 'THOMP6',
    status: 'offline',
    stats: {
      totalFocusMinutes: 2100,
      totalSessions: 130,
      currentStreak: 0,
      longestStreak: 30,
      weeklyFocusMinutes: 95,
      lastWeekReset: new Date(),
      badges: [],
    },
  },
];

// Générer le classement initial à partir des utilisateurs mockés
function generateInitialLeaderboard(): LeaderboardEntry[] {
  const sorted = [...MOCK_USERS].sort(
    (a, b) => b.stats.weeklyFocusMinutes - a.stats.weeklyFocusMinutes
  );

  return sorted.map((user, index) => ({
    userId: user.id,
    username: user.username,
    displayName: user.displayName,
    avatar: user.avatar,
    weeklyFocusMinutes: user.stats.weeklyFocusMinutes,
    rank: index + 1,
    trend: 'stable',
    sessionsCount: Math.floor(user.stats.weeklyFocusMinutes / 20),
    lastUpdated: new Date(),
  }));
}

// Générer des amitiés mockées
function generateMockFriends(currentUserId: string): Friend[] {
  const otherUsers = MOCK_USERS.filter((u) => u.id !== currentUserId);
  return otherUsers.slice(0, 3).map((user) => ({
    id: `${currentUserId}_${user.id}`,
    userId: currentUserId,
    friendId: user.id,
    status: 'accepted',
    requestedAt: new Date('2026-03-01'),
    acceptedAt: new Date('2026-03-02'),
    friendData: {
      username: user.username,
      displayName: user.displayName,
      avatar: user.avatar,
      status: user.status,
      currentTask: user.currentTask,
      weeklyFocusMinutes: user.stats.weeklyFocusMinutes,
    },
  }));
}

// Clés de stockage
const STORAGE_KEYS = {
  CURRENT_USER: 'focusflow_current_user',
  LEADERBOARD: 'focusflow_leaderboard',
  FRIENDS: 'focusflow_friends',
  SESSIONS: 'focusflow_sessions',
};

// Générer un code unique
function generateUniqueCode(): string {
  return Math.random().toString(36).substring(2, 8).toUpperCase();
}

export const [SocialContext, useSocial] = createContextHook(() => {
  const queryClient = useQueryClient();
  const [isInitialized, setIsInitialized] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [friends, setFriends] = useState<Friend[]>([]);
  const [friendRequests, setFriendRequests] = useState<FriendRequest[]>([]);

  // Initialisation - Charger les données depuis AsyncStorage ou créer un nouvel utilisateur
  useEffect(() => {
    const initialize = async () => {
      try {
        const storedUser = await AsyncStorage.getItem(STORAGE_KEYS.CURRENT_USER);
        const storedLeaderboard = await AsyncStorage.getItem(STORAGE_KEYS.LEADERBOARD);
        const storedFriends = await AsyncStorage.getItem(STORAGE_KEYS.FRIENDS);

        if (storedUser) {
          setCurrentUser(JSON.parse(storedUser));
        } else {
          // Créer un nouvel utilisateur par défaut
          const newUser: User = {
            id: `user_${Date.now()}`,
            username: `focus_user_${generateUniqueCode()}`,
            displayName: 'Vous',
            avatar: undefined,
            email: '',
            uniqueCode: generateUniqueCode(),
            status: 'free',
            createdAt: new Date(),
            updatedAt: new Date(),
            stats: {
              totalFocusMinutes: 0,
              totalSessions: 0,
              currentStreak: 0,
              longestStreak: 0,
              weeklyFocusMinutes: 0,
              lastWeekReset: new Date(),
              badges: [],
            },
          };
          setCurrentUser(newUser);
          await AsyncStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(newUser));
        }

        if (storedLeaderboard) {
          setLeaderboard(JSON.parse(storedLeaderboard));
        } else {
          const initialLeaderboard = generateInitialLeaderboard();
          setLeaderboard(initialLeaderboard);
          await AsyncStorage.setItem(STORAGE_KEYS.LEADERBOARD, JSON.stringify(initialLeaderboard));
        }

        if (storedFriends && storedUser) {
          setFriends(JSON.parse(storedFriends));
        } else if (storedUser) {
          const initialFriends = generateMockFriends(JSON.parse(storedUser).id);
          setFriends(initialFriends);
          await AsyncStorage.setItem(STORAGE_KEYS.FRIENDS, JSON.stringify(initialFriends));
        }

        setIsInitialized(true);
      } catch (error) {
        console.error('Erreur initialisation:', error);
        // Fallback aux données initiales
        const initialLeaderboard = generateInitialLeaderboard();
        setLeaderboard(initialLeaderboard);
        setIsInitialized(true);
      }
    };

    initialize();
  }, []);

  // Sauvegarder l'utilisateur courant
  const saveUser = useCallback(async (user: User) => {
    setCurrentUser(user);
    await AsyncStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(user));
  }, []);

  // Sauvegarder le classement
  const saveLeaderboard = useCallback(async (entries: LeaderboardEntry[]) => {
    setLeaderboard(entries);
    await AsyncStorage.setItem(STORAGE_KEYS.LEADERBOARD, JSON.stringify(entries));
  }, []);

  // Créer un utilisateur
  const createUser = useMutation({
    mutationFn: async (userData: Partial<User>) => {
      const newUser: User = {
        id: `user_${Date.now()}`,
        username: userData.username || `user_${generateUniqueCode()}`,
        displayName: userData.displayName || 'Nouvel Utilisateur',
        email: userData.email || '',
        avatar: userData.avatar,
        uniqueCode: generateUniqueCode(),
        status: 'free',
        createdAt: new Date(),
        updatedAt: new Date(),
        stats: {
          totalFocusMinutes: 0,
          totalSessions: 0,
          currentStreak: 0,
          longestStreak: 0,
          weeklyFocusMinutes: 0,
          lastWeekReset: new Date(),
          badges: [],
        },
        ...userData,
      };

      await saveUser(newUser);

      // Ajouter au classement
      const newEntry: LeaderboardEntry = {
        userId: newUser.id,
        username: newUser.username,
        displayName: newUser.displayName,
        avatar: newUser.avatar,
        weeklyFocusMinutes: 0,
        rank: leaderboard.length + 1,
        trend: 'stable',
        sessionsCount: 0,
        lastUpdated: new Date(),
      };

      const updatedLeaderboard = [...leaderboard, newEntry];
      await saveLeaderboard(updatedLeaderboard);

      // Créer des amis mockés
      const mockFriends = generateMockFriends(newUser.id);
      setFriends(mockFriends);
      await AsyncStorage.setItem(STORAGE_KEYS.FRIENDS, JSON.stringify(mockFriends));

      return newUser;
    },
  });

  // Mettre à jour le statut
  const updateStatus = useMutation({
    mutationFn: async ({ status, currentTask }: { status: UserStatus; currentTask?: string }) => {
      if (!currentUser) throw new Error('Utilisateur non connecté');

      const updatedUser: User = {
        ...currentUser,
        status,
        currentTask: currentTask || undefined,
        updatedAt: new Date(),
      };

      await saveUser(updatedUser);
      return updatedUser;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user'] });
    },
  });

  // Ajouter des minutes de focus - MET À JOUR LE CLASSEMENT LOCAL
  const addFocusMinutes = useMutation({
    mutationFn: async (minutes: number) => {
      if (!currentUser) throw new Error('Utilisateur non connecté');

      // Mettre à jour l'utilisateur
      const updatedUser: User = {
        ...currentUser,
        stats: {
          ...currentUser.stats,
          totalFocusMinutes: currentUser.stats.totalFocusMinutes + minutes,
          totalSessions: currentUser.stats.totalSessions + 1,
          weeklyFocusMinutes: currentUser.stats.weeklyFocusMinutes + minutes,
        },
        updatedAt: new Date(),
      };

      await saveUser(updatedUser);

      // Mettre à jour le classement
      const existingEntryIndex = leaderboard.findIndex((e) => e.userId === currentUser.id);
      let updatedLeaderboard: LeaderboardEntry[];

      if (existingEntryIndex >= 0) {
        // Mettre à jour l'entrée existante
        updatedLeaderboard = leaderboard.map((entry, index) =>
          index === existingEntryIndex
            ? {
                ...entry,
                weeklyFocusMinutes: entry.weeklyFocusMinutes + minutes,
                sessionsCount: entry.sessionsCount + 1,
                lastUpdated: new Date(),
              }
            : entry
        );
      } else {
        // Créer une nouvelle entrée
        const newEntry: LeaderboardEntry = {
          userId: currentUser.id,
          username: currentUser.username,
          displayName: currentUser.displayName,
          avatar: currentUser.avatar,
          weeklyFocusMinutes: minutes,
          rank: leaderboard.length + 1,
          trend: 'up',
          sessionsCount: 1,
          lastUpdated: new Date(),
        };
        updatedLeaderboard = [...leaderboard, newEntry];
      }

      // Recalculer les rangs
      updatedLeaderboard = updatedLeaderboard
        .sort((a, b) => b.weeklyFocusMinutes - a.weeklyFocusMinutes)
        .map((entry, index) => ({
          ...entry,
          rank: index + 1,
        }));

      await saveLeaderboard(updatedLeaderboard);

      // Vérifier les badges
      const newBadges = checkBadgesUnlocked(
        {
          totalSessions: updatedUser.stats.totalSessions,
          totalFocusMinutes: updatedUser.stats.totalFocusMinutes,
          currentStreak: updatedUser.stats.currentStreak,
          friendsCount: friends.length,
        },
        updatedUser.stats.badges
      );

      if (newBadges.length > 0) {
        const userWithBadges: User = {
          ...updatedUser,
          stats: {
            ...updatedUser.stats,
            badges: [...updatedUser.stats.badges, ...newBadges],
          },
        };
        await saveUser(userWithBadges);
      }

      return minutes;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user'] });
      queryClient.invalidateQueries({ queryKey: ['leaderboard'] });
    },
  });

  // Envoyer une demande d'ami (simulé)
  const sendFriendRequest = useMutation({
    mutationFn: async (friendCode: string) => {
      if (!currentUser) throw new Error('Utilisateur non connecté');

      // Simuler la recherche par code
      const targetUser = MOCK_USERS.find((u) => u.uniqueCode === friendCode.toUpperCase());

      if (!targetUser) {
        throw new Error('Utilisateur non trouvé avec ce code');
      }

      if (targetUser.id === currentUser.id) {
        throw new Error('Vous ne pouvez pas vous ajouter vous-même');
      }

      // Vérifier si déjà ami
      if (friends.some((f) => f.friendId === targetUser.id)) {
        throw new Error('Cet utilisateur est déjà dans votre liste d\'amis');
      }

      // Créer une demande simulée
      const request: FriendRequest = {
        id: `${currentUser.id}_${targetUser.id}`,
        fromUserId: currentUser.id,
        toUserId: targetUser.id,
        fromUserData: {
          username: currentUser.username,
          displayName: currentUser.displayName,
          avatar: currentUser.avatar,
        },
        status: 'pending',
        createdAt: new Date(),
      };

      setFriendRequests((prev) => [...prev, request]);
      return request;
    },
  });

  // Accepter une demande d'ami
  const acceptFriendRequest = useMutation({
    mutationFn: async (requestId: string) => {
      const request = friendRequests.find((r) => r.id === requestId);
      if (!request) throw new Error('Demande non trouvée');

      const targetUser = MOCK_USERS.find((u) => u.id === request.fromUserId);
      if (!targetUser) throw new Error('Utilisateur non trouvé');

      const newFriend: Friend = {
        id: `${currentUser?.id}_${targetUser.id}`,
        userId: currentUser!.id,
        friendId: targetUser.id,
        status: 'accepted',
        requestedAt: request.createdAt,
        acceptedAt: new Date(),
        friendData: {
          username: targetUser.username,
          displayName: targetUser.displayName,
          avatar: targetUser.avatar,
          status: targetUser.status,
          currentTask: targetUser.currentTask,
          weeklyFocusMinutes: targetUser.stats.weeklyFocusMinutes,
        },
      };

      const updatedFriends = [...friends, newFriend];
      setFriends(updatedFriends);
      await AsyncStorage.setItem(STORAGE_KEYS.FRIENDS, JSON.stringify(updatedFriends));

      setFriendRequests((prev) => prev.filter((r) => r.id !== requestId));
    },
  });

  // Réinitialiser le classement hebdomadaire
  const resetWeeklyLeaderboard = useCallback(async () => {
    if (!currentUser) return;

    // Réinitialiser les minutes hebdomadaires de l'utilisateur
    const updatedUser: User = {
      ...currentUser,
      stats: {
        ...currentUser.stats,
        weeklyFocusMinutes: 0,
        lastWeekReset: new Date(),
      },
    };
    await saveUser(updatedUser);

    // Réinitialiser le classement avec les utilisateurs mockés
    const freshLeaderboard = generateInitialLeaderboard();
    await saveLeaderboard(freshLeaderboard);

    queryClient.invalidateQueries({ queryKey: ['leaderboard'] });
  }, [currentUser, queryClient]);

  return {
    currentUserId: currentUser?.id || null,
    currentUser,
    isLoadingUser: !isInitialized,
    createUser,
    updateStatus,
    addFocusMinutes,
    friends,
    isLoadingFriends: !isInitialized,
    friendRequests,
    isLoadingRequests: false,
    sendFriendRequest,
    acceptFriendRequest,
    leaderboard,
    isLoadingLeaderboard: !isInitialized,
    refreshFriends: () => queryClient.invalidateQueries({ queryKey: ['friends'] }),
    refreshLeaderboard: () => queryClient.invalidateQueries({ queryKey: ['leaderboard'] }),
    resetWeeklyLeaderboard,
  };
});

export default SocialContext;
