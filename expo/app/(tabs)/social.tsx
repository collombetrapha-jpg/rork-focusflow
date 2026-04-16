import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  Alert,
} from 'react-native';
import {
  Users,
  UserPlus,
  Check,
  Copy,
  Search,
  Clock,
  Target,
  Flame,
  Crown,
  Trophy,
  TrendingUp,
  TrendingDown,
  Minus,
  Medal,
  Award,
} from 'lucide-react-native';
import { useTheme } from '@/lib/themeContext';
import { useSocial } from '@/lib/social/SocialContext';
import type { Friend, FriendRequest } from '@/types/social';
import { getCurrentWeekId, getNextMondayMidnight } from '@/types/social';
import BadgeCollection from '@/components/BadgeCollection';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import * as Haptics from 'expo-haptics';

const RANK_COLORS = ['#FFD700', '#C0C0C0', '#CD7F32'];

function formatMinutes(minutes: number): string {
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
}

function FriendCard({ friend, colors, isDark }: { friend: Friend; colors: ReturnType<typeof useTheme>['colors']; isDark: boolean }) {
  const statusColors = { focus: colors.success, free: colors.textMuted, offline: colors.textMuted };
  const statusLabels = { focus: 'En focus', free: 'Disponible', offline: 'Hors ligne' };

  return (
    <View style={[styles.friendCard, { backgroundColor: colors.surface }]}>
      <View style={styles.friendRow}>
        <View style={styles.friendAvatarContainer}>
          {friend.friendData?.avatar ? (
            <Image source={{ uri: friend.friendData.avatar }} style={styles.friendAvatar} />
          ) : (
            <View style={[styles.friendAvatarPlaceholder, { backgroundColor: colors.surfaceLight }]}>
              <Text style={[styles.friendAvatarText, { color: colors.primary }]}>{friend.friendData?.displayName?.charAt(0).toUpperCase() || '?'}</Text>
            </View>
          )}
          <View style={[styles.statusIndicator, { backgroundColor: statusColors[friend.friendData?.status || 'offline'], borderColor: colors.background }]} />
        </View>
        <View style={styles.friendInfo}>
          <Text style={[styles.friendName, { color: colors.text }]} numberOfLines={1}>{friend.friendData?.displayName || 'Utilisateur'}</Text>
          <Text style={[styles.friendUsername, { color: colors.textMuted }]}>@{friend.friendData?.username || 'unknown'}</Text>
          <View style={styles.friendStatusRow}>
            <View style={[styles.statusDot, { backgroundColor: statusColors[friend.friendData?.status || 'offline'] }]} />
            <Text style={[styles.friendStatus, { color: colors.textSecondary }]}>{statusLabels[friend.friendData?.status || 'offline']}</Text>
          </View>
        </View>
        <View style={styles.friendStats}>
          <Text style={[styles.weeklyMinutes, { color: colors.primary }]}>{friend.friendData?.weeklyFocusMinutes || 0}m</Text>
          <Text style={[styles.weeklyLabel, { color: colors.textMuted }]}>cette semaine</Text>
        </View>
      </View>
      <View style={styles.progressContainer}>
        <View style={[styles.progressBackground, { backgroundColor: colors.surfaceLight }]}>
          <View style={[styles.progressFill, { backgroundColor: colors.primary, width: `${Math.min(((friend.friendData?.weeklyFocusMinutes || 0) / 300) * 100, 100)}%` }]} />
        </View>
      </View>
    </View>
  );
}

function MiniLeaderboard({ colors, isDark }: { colors: ReturnType<typeof useTheme>['colors']; isDark: boolean }) {
  const { leaderboard, currentUserId } = useSocial();
  const top5 = leaderboard.slice(0, 5);
  const currentWeek = getCurrentWeekId();
  const nextReset = getNextMondayMidnight();
  const daysUntilReset = Math.ceil((nextReset.getTime() - Date.now()) / (1000 * 60 * 60 * 24));

  return (
    <View style={[styles.leaderboardCard, { backgroundColor: colors.surface, borderColor: colors.cardBorder }]}>
      <View style={styles.leaderboardHeader}>
        <Trophy size={18} color={colors.primary} />
        <Text style={[styles.leaderboardTitle, { color: colors.text }]}>Classement Hebdomadaire</Text>
      </View>
      <Text style={[styles.leaderboardSub, { color: colors.textMuted }]}>Semaine {currentWeek} • Reset dans {daysUntilReset}j</Text>

      {top5.map((entry, index) => {
        const isCurrentUser = entry.userId === currentUserId;
        const isTop3 = index < 3;
        return (
          <View key={entry.userId} style={[styles.rankRow, isCurrentUser && { backgroundColor: isDark ? 'rgba(45, 212, 191, 0.08)' : 'rgba(13, 148, 136, 0.06)', borderRadius: 12 }]}>
            <View style={styles.rankBadge}>
              {index === 0 && <Crown size={16} color={RANK_COLORS[0]} />}
              {index === 1 && <Medal size={16} color={RANK_COLORS[1]} />}
              {index === 2 && <Award size={16} color={RANK_COLORS[2]} />}
              {index > 2 && <Text style={[styles.rankNum, { color: colors.textMuted }]}>#{index + 1}</Text>}
            </View>
            {entry.avatar ? (
              <Image source={{ uri: entry.avatar }} style={styles.rankAvatar} />
            ) : (
              <View style={[styles.rankAvatarPlaceholder, { backgroundColor: colors.surfaceLight }]}>
                <Text style={[styles.rankAvatarText, { color: colors.primary }]}>{entry.displayName.charAt(0)}</Text>
              </View>
            )}
            <View style={styles.rankInfo}>
              <Text style={[styles.rankName, { color: colors.text }]} numberOfLines={1}>
                {entry.displayName}{isCurrentUser ? ' (Vous)' : ''}
              </Text>
            </View>
            <Text style={[styles.rankMinutes, { color: isTop3 ? RANK_COLORS[index] : colors.primary }]}>{formatMinutes(entry.weeklyFocusMinutes)}</Text>
          </View>
        );
      })}
    </View>
  );
}

function StatCard({ icon: Icon, value, label, color, colors }: { icon: typeof Clock; value: string; label: string; color: string; colors: ReturnType<typeof useTheme>['colors'] }) {
  return (
    <View style={[styles.statCard, { backgroundColor: colors.surface }]}>
      <Icon size={24} color={color} />
      <Text style={[styles.statValue, { color: colors.text }]}>{value}</Text>
      <Text style={[styles.statLabel, { color: colors.textMuted }]}>{label}</Text>
    </View>
  );
}

export default function SocialScreen() {
  const insets = useSafeAreaInsets();
  const { colors, isDark } = useTheme();
  const { currentUser, currentUserId, friends, friendRequests, sendFriendRequest, acceptFriendRequest, isLoadingFriends, isLoadingRequests, createUser } = useSocial();

  const [friendCode, setFriendCode] = useState('');
  const [activeTab, setActiveTab] = useState<'friends' | 'requests'>('friends');
  const [showAddModal, setShowAddModal] = useState(false);

  if (!currentUserId && !createUser.isPending) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background, paddingTop: insets.top }]}>
        <StatusBar style={colors.statusBar} />
        <View style={styles.setupContainer}>
          <Users size={64} color={colors.primary} />
          <Text style={[styles.setupTitle, { color: colors.text }]}>Rejoignez la communauté</Text>
          <Text style={[styles.setupText, { color: colors.textSecondary }]}>Créez votre profil pour défier vos amis et grimper dans le classement !</Text>
          <TouchableOpacity style={[styles.setupButton, { backgroundColor: colors.primary }]} onPress={() => createUser.mutate({ username: `user_${Math.random().toString(36).substring(2, 6)}`, displayName: 'Nouvel Utilisateur' })}>
            <Text style={styles.setupButtonText}>Créer mon profil</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  const handleAddFriend = () => {
    if (!friendCode.trim()) return;
    sendFriendRequest.mutate(friendCode.trim(), {
      onSuccess: () => { Alert.alert('Succès', 'Demande d\'ami envoyée !'); setFriendCode(''); setShowAddModal(false); },
      onError: (error) => { Alert.alert('Erreur', error.message || 'Impossible d\'envoyer la demande'); },
    });
  };

  const copyCode = () => {
    if (currentUser?.uniqueCode) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      Alert.alert('Code copié', `Votre code ${currentUser.uniqueCode} a été copié !`);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingTop: insets.top }]}>
      <StatusBar style={colors.statusBar} />
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View style={styles.headerTop}>
            <View style={styles.avatarContainer}>
              {currentUser?.avatar ? (
                <Image source={{ uri: currentUser.avatar }} style={[styles.avatar, { borderColor: colors.primary }]} />
              ) : (
                <View style={[styles.avatarPlaceholder, { backgroundColor: colors.surfaceLight, borderColor: colors.primary }]}>
                  <Text style={[styles.avatarText, { color: colors.primary }]}>{currentUser?.displayName?.charAt(0).toUpperCase() || '?'}</Text>
                </View>
              )}
            </View>
            <View style={styles.headerInfo}>
              <Text style={[styles.displayName, { color: colors.text }]}>{currentUser?.displayName || 'Chargement...'}</Text>
              <Text style={[styles.username, { color: colors.textMuted }]}>@{currentUser?.username || '...'}</Text>
              <TouchableOpacity style={[styles.codeButton, { backgroundColor: colors.surfaceLight }]} onPress={copyCode}>
                <Text style={[styles.codeText, { color: colors.primary }]}>Code: {currentUser?.uniqueCode || '...'}</Text>
                <Copy size={14} color={colors.primary} />
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {currentUser && (
          <View style={styles.statsGrid}>
            <StatCard icon={Clock} value={`${currentUser.stats.totalFocusMinutes}m`} label="Total" color={colors.primary} colors={colors} />
            <StatCard icon={Target} value={`${currentUser.stats.totalSessions}`} label="Sessions" color={colors.accent} colors={colors} />
            <StatCard icon={Flame} value={`${currentUser.stats.currentStreak}`} label="Série" color="#F59E0B" colors={colors} />
            <StatCard icon={Crown} value={`${currentUser.stats.longestStreak}`} label="Record" color="#FFD700" colors={colors} />
          </View>
        )}

        {currentUser && <BadgeCollection unlockedBadges={currentUser.stats.badges} />}

        <MiniLeaderboard colors={colors} isDark={isDark} />

        <View style={styles.tabContainer}>
          <TouchableOpacity style={[styles.tab, activeTab === 'friends' && { backgroundColor: isDark ? 'rgba(45, 212, 191, 0.12)' : 'rgba(13, 148, 136, 0.08)', borderWidth: 1, borderColor: colors.primary }]} onPress={() => setActiveTab('friends')}>
            <Users size={18} color={activeTab === 'friends' ? colors.primary : colors.textMuted} />
            <Text style={[styles.tabText, { color: activeTab === 'friends' ? colors.primary : colors.textMuted }]}>Amis ({friends.length})</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.tab, activeTab === 'requests' && { backgroundColor: isDark ? 'rgba(45, 212, 191, 0.12)' : 'rgba(13, 148, 136, 0.08)', borderWidth: 1, borderColor: colors.primary }]} onPress={() => setActiveTab('requests')}>
            <UserPlus size={18} color={activeTab === 'requests' ? colors.primary : colors.textMuted} />
            <Text style={[styles.tabText, { color: activeTab === 'requests' ? colors.primary : colors.textMuted }]}>Demandes ({friendRequests.length})</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={[styles.addButton, { backgroundColor: colors.primary }]} onPress={() => setShowAddModal(true)}>
          <UserPlus size={20} color="#000000" />
          <Text style={styles.addButtonText}>Ajouter un ami</Text>
        </TouchableOpacity>

        {activeTab === 'friends' && (
          <>
            {isLoadingFriends ? (
              <ActivityIndicator size="large" color={colors.primary} style={styles.loader} />
            ) : friends.length === 0 ? (
              <View style={styles.emptyState}>
                <Users size={48} color={colors.textMuted} />
                <Text style={[styles.emptyTitle, { color: colors.text }]}>Pas encore d'amis</Text>
                <Text style={[styles.emptyText, { color: colors.textSecondary }]}>Ajoutez des amis pour voir leurs statistiques et rivaliser avec eux !</Text>
              </View>
            ) : (
              friends.map((friend) => <FriendCard key={friend.id} friend={friend} colors={colors} isDark={isDark} />)
            )}
          </>
        )}

        {activeTab === 'requests' && (
          <>
            {isLoadingRequests ? (
              <ActivityIndicator size="large" color={colors.primary} style={styles.loader} />
            ) : friendRequests.length === 0 ? (
              <View style={styles.emptyState}>
                <Check size={48} color={colors.textMuted} />
                <Text style={[styles.emptyTitle, { color: colors.text }]}>Pas de demandes</Text>
                <Text style={[styles.emptyText, { color: colors.textSecondary }]}>Vos demandes en attente apparaîtront ici.</Text>
              </View>
            ) : (
              friendRequests.map((request) => (
                <View key={request.id} style={[styles.requestCard, { backgroundColor: colors.surface }]}>
                  <View style={styles.requestRow}>
                    <View style={[styles.requestAvatarPlaceholder, { backgroundColor: colors.surfaceLight }]}>
                      <Text style={[styles.requestAvatarText, { color: colors.primary }]}>{request.fromUserData.displayName.charAt(0).toUpperCase()}</Text>
                    </View>
                    <View style={styles.requestInfo}>
                      <Text style={[styles.requestName, { color: colors.text }]}>{request.fromUserData.displayName}</Text>
                      <Text style={[styles.requestUsername, { color: colors.textMuted }]}>@{request.fromUserData.username}</Text>
                    </View>
                    <TouchableOpacity style={[styles.acceptBtn, { backgroundColor: colors.success }]} onPress={() => acceptFriendRequest.mutate(request.id)}>
                      <Check size={18} color="#000000" />
                    </TouchableOpacity>
                  </View>
                </View>
              ))
            )}
          </>
        )}
      </ScrollView>

      {showAddModal && (
        <View style={styles.modalOverlay}>
          <View style={[styles.modal, { backgroundColor: colors.surface }]}>
            <Text style={[styles.modalTitle, { color: colors.text }]}>Ajouter un ami</Text>
            <Text style={[styles.modalText, { color: colors.textSecondary }]}>Entrez le code unique de votre ami.</Text>
            <View style={[styles.inputContainer, { backgroundColor: colors.background }]}>
              <Search size={20} color={colors.textMuted} />
              <TextInput style={[styles.input, { color: colors.text }]} placeholder="Code ami (ex: ABC123)" placeholderTextColor={colors.textMuted} value={friendCode} onChangeText={setFriendCode} autoCapitalize="characters" maxLength={6} />
            </View>
            <View style={styles.modalButtons}>
              <TouchableOpacity style={[styles.modalButton, { backgroundColor: colors.surfaceLight }]} onPress={() => { setShowAddModal(false); setFriendCode(''); }}>
                <Text style={[styles.cancelBtnText, { color: colors.text }]}>Annuler</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.modalButton, { backgroundColor: colors.primary }]} onPress={handleAddFriend} disabled={sendFriendRequest.isPending || !friendCode.trim()}>
                {sendFriendRequest.isPending ? <ActivityIndicator size="small" color="#000000" /> : <Text style={styles.confirmBtnText}>Envoyer</Text>}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollView: { flex: 1 },
  scrollContent: { paddingHorizontal: 16, paddingTop: 20, paddingBottom: 100 },
  setupContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40 },
  setupTitle: { fontSize: 24, fontWeight: '700' as const, marginTop: 24 },
  setupText: { fontSize: 16, textAlign: 'center', marginTop: 12, marginBottom: 32 },
  setupButton: { paddingHorizontal: 32, paddingVertical: 16, borderRadius: 12 },
  setupButtonText: { fontSize: 16, fontWeight: '600' as const, color: '#000000' },
  header: { marginBottom: 24 },
  headerTop: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  avatarContainer: { position: 'relative' },
  avatar: { width: 80, height: 80, borderRadius: 40, borderWidth: 3 },
  avatarPlaceholder: { width: 80, height: 80, borderRadius: 40, justifyContent: 'center', alignItems: 'center', borderWidth: 3 },
  avatarText: { fontSize: 32, fontWeight: '700' as const },
  headerInfo: { flex: 1 },
  displayName: { fontSize: 24, fontWeight: '700' as const },
  username: { fontSize: 14, marginTop: 2 },
  codeButton: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 8, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8, alignSelf: 'flex-start' },
  codeText: { fontSize: 13, fontWeight: '600' as const },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginBottom: 24 },
  statCard: { width: '23%', aspectRatio: 1, borderRadius: 12, justifyContent: 'center', alignItems: 'center', padding: 8 },
  statValue: { fontSize: 16, fontWeight: '700' as const, marginTop: 4 },
  statLabel: { fontSize: 10, textAlign: 'center', marginTop: 2 },
  leaderboardCard: { borderRadius: 20, padding: 18, marginBottom: 20, borderWidth: 1 },
  leaderboardHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 },
  leaderboardTitle: { fontSize: 16, fontWeight: '600' as const },
  leaderboardSub: { fontSize: 12, marginBottom: 14 },
  rankRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8, paddingHorizontal: 6 },
  rankBadge: { width: 28, alignItems: 'center' },
  rankNum: { fontSize: 13, fontWeight: '600' as const },
  rankAvatar: { width: 36, height: 36, borderRadius: 18 },
  rankAvatarPlaceholder: { width: 36, height: 36, borderRadius: 18, justifyContent: 'center', alignItems: 'center' },
  rankAvatarText: { fontSize: 14, fontWeight: '700' as const },
  rankInfo: { flex: 1 },
  rankName: { fontSize: 14, fontWeight: '500' as const },
  rankMinutes: { fontSize: 15, fontWeight: '700' as const },
  tabContainer: { flexDirection: 'row', gap: 8, marginBottom: 16 },
  tab: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 12, borderRadius: 12 },
  tabText: { fontSize: 14, fontWeight: '600' as const },
  addButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 14, borderRadius: 12, marginBottom: 16 },
  addButtonText: { fontSize: 16, fontWeight: '600' as const, color: '#000000' },
  loader: { marginVertical: 40 },
  emptyState: { alignItems: 'center', paddingVertical: 60 },
  emptyTitle: { fontSize: 18, fontWeight: '600' as const, marginTop: 16 },
  emptyText: { fontSize: 14, textAlign: 'center', marginTop: 8, paddingHorizontal: 40 },
  friendCard: { borderRadius: 16, padding: 16, marginBottom: 12 },
  friendRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  friendAvatarContainer: { position: 'relative' },
  friendAvatar: { width: 50, height: 50, borderRadius: 25 },
  friendAvatarPlaceholder: { width: 50, height: 50, borderRadius: 25, justifyContent: 'center', alignItems: 'center' },
  friendAvatarText: { fontSize: 20, fontWeight: '700' as const },
  statusIndicator: { position: 'absolute', bottom: 0, right: 0, width: 14, height: 14, borderRadius: 7, borderWidth: 2 },
  friendInfo: { flex: 1 },
  friendName: { fontSize: 16, fontWeight: '600' as const },
  friendUsername: { fontSize: 12 },
  friendStatusRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 },
  statusDot: { width: 6, height: 6, borderRadius: 3 },
  friendStatus: { fontSize: 12 },
  friendStats: { alignItems: 'flex-end' },
  weeklyMinutes: { fontSize: 18, fontWeight: '700' as const },
  weeklyLabel: { fontSize: 10 },
  progressContainer: { marginTop: 12 },
  progressBackground: { height: 4, borderRadius: 2, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 2 },
  requestCard: { borderRadius: 16, padding: 16, marginBottom: 12 },
  requestRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  requestAvatarPlaceholder: { width: 50, height: 50, borderRadius: 25, justifyContent: 'center', alignItems: 'center' },
  requestAvatarText: { fontSize: 20, fontWeight: '700' as const },
  requestInfo: { flex: 1 },
  requestName: { fontSize: 16, fontWeight: '600' as const },
  requestUsername: { fontSize: 12 },
  acceptBtn: { width: 40, height: 40, borderRadius: 20, justifyContent: 'center', alignItems: 'center' },
  modalOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0, 0, 0, 0.8)', justifyContent: 'center', alignItems: 'center', padding: 20 },
  modal: { width: '100%', maxWidth: 360, borderRadius: 20, padding: 24 },
  modalTitle: { fontSize: 20, fontWeight: '700' as const, marginBottom: 8 },
  modalText: { fontSize: 14, marginBottom: 20 },
  inputContainer: { flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: 12, paddingHorizontal: 16, marginBottom: 20 },
  input: { flex: 1, height: 50, fontSize: 16 },
  modalButtons: { flexDirection: 'row', gap: 12 },
  modalButton: { flex: 1, paddingVertical: 14, borderRadius: 12, alignItems: 'center' },
  cancelBtnText: { fontSize: 16, fontWeight: '600' as const },
  confirmBtnText: { fontSize: 16, fontWeight: '600' as const, color: '#000000' },
});
