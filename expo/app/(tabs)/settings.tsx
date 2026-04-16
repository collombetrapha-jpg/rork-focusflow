import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  Switch,
  TextInput,
  Modal,
  Alert,
} from 'react-native';
import {
  Bell,
  Moon,
  Sun,
  Volume2,
  Shield,
  HelpCircle,
  Info,
  ChevronRight,
  User,
  Zap,
  Clock,
  Crown,
  Compass,
  Edit3,
  Check,
  X,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { router } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { useTheme } from '@/lib/themeContext';
import { useApp } from '@/lib/appContext';

const DURATION_OPTIONS = [25, 45, 60];

interface SettingItemProps {
  icon: React.ReactNode;
  title: string;
  subtitle?: string;
  hasSwitch?: boolean;
  value?: boolean;
  onValueChange?: (value: boolean) => void;
  onPress?: () => void;
  showArrow?: boolean;
  rightElement?: React.ReactNode;
  colors: ReturnType<typeof useTheme>['colors'];
  isDark: boolean;
}

const SettingItem = ({
  icon, title, subtitle, hasSwitch, value, onValueChange, onPress, showArrow = true, rightElement, colors, isDark,
}: SettingItemProps) => (
  <TouchableOpacity
    style={[styles.settingItem, { borderBottomColor: colors.cardBorder }]}
    onPress={onPress}
    disabled={hasSwitch && !onPress}
    activeOpacity={onPress ? 0.7 : 1}
  >
    <View style={[styles.settingIcon, { backgroundColor: isDark ? 'rgba(45, 212, 191, 0.08)' : 'rgba(13, 148, 136, 0.08)' }]}>{icon}</View>
    <View style={styles.settingContent}>
      <Text style={[styles.settingTitle, { color: colors.text }]}>{title}</Text>
      {subtitle ? <Text style={[styles.settingSubtitle, { color: colors.textMuted }]}>{subtitle}</Text> : null}
    </View>
    {rightElement}
    {hasSwitch ? (
      <Switch
        value={value}
        onValueChange={onValueChange}
        trackColor={{ false: colors.surfaceLight, true: colors.primary }}
        thumbColor={value ? '#000000' : '#f4f3f4'}
      />
    ) : showArrow ? (
      <ChevronRight size={20} color={colors.textMuted} />
    ) : null}
  </TouchableOpacity>
);

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const { colors, isDark, toggleTheme } = useTheme();
  const {
    isPremium, strictModeEnabled, toggleStrictMode, notificationsEnabled, toggleNotifications,
    defaultDuration, changeDefaultDuration, username, changeUsername, soundsEnabled, toggleSounds,
  } = useApp();

  const [showDurationPicker, setShowDurationPicker] = useState(false);
  const [showNameEditor, setShowNameEditor] = useState(false);
  const [editName, setEditName] = useState(username);

  const handleStrictToggle = (value: boolean) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    toggleStrictMode(value);
  };

  const handleThemeToggle = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    toggleTheme();
  };

  const handleDurationSelect = (duration: number) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    changeDefaultDuration(duration);
    setShowDurationPicker(false);
  };

  const handleSaveName = () => {
    if (editName.trim()) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      changeUsername(editName.trim());
      setShowNameEditor(false);
    }
  };

  const openPaywall = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    router.push('/paywall');
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingTop: insets.top }]}>
      <StatusBar style={colors.statusBar} />

      <Modal visible={showDurationPicker} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={[styles.pickerModal, { backgroundColor: colors.surface }]}>
            <Text style={[styles.pickerTitle, { color: colors.text }]}>Durée par défaut</Text>
            <Text style={[styles.pickerSubtitle, { color: colors.textMuted }]}>Choisissez la durée du timer Pomodoro</Text>
            <View style={styles.durationOptions}>
              {DURATION_OPTIONS.map((dur) => (
                <TouchableOpacity
                  key={dur}
                  style={[
                    styles.durationOption,
                    { backgroundColor: dur === defaultDuration ? colors.primary : (isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.04)'), borderColor: dur === defaultDuration ? colors.primary : colors.cardBorder },
                  ]}
                  onPress={() => handleDurationSelect(dur)}
                >
                  <Text style={[styles.durationNum, { color: dur === defaultDuration ? '#050B14' : colors.text }]}>{dur}</Text>
                  <Text style={[styles.durationLabel, { color: dur === defaultDuration ? '#050B14' : colors.textMuted }]}>min</Text>
                </TouchableOpacity>
              ))}
            </View>
            <TouchableOpacity style={[styles.pickerClose, { backgroundColor: colors.surfaceLight }]} onPress={() => setShowDurationPicker(false)}>
              <Text style={[styles.pickerCloseText, { color: colors.text }]}>Fermer</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <Modal visible={showNameEditor} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={[styles.pickerModal, { backgroundColor: colors.surface }]}>
            <Text style={[styles.pickerTitle, { color: colors.text }]}>Modifier le profil</Text>
            <TextInput
              style={[styles.nameInput, { backgroundColor: colors.inputBg, color: colors.text, borderColor: colors.cardBorder }]}
              placeholder="Votre nom..."
              placeholderTextColor={colors.textMuted}
              value={editName}
              onChangeText={setEditName}
              autoFocus
              onSubmitEditing={handleSaveName}
            />
            <View style={styles.nameActions}>
              <TouchableOpacity style={[styles.nameCancelBtn, { backgroundColor: colors.surfaceLight }]} onPress={() => { setShowNameEditor(false); setEditName(username); }}>
                <Text style={[styles.nameCancelText, { color: colors.text }]}>Annuler</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.nameSaveBtn, { backgroundColor: colors.primary }]} onPress={handleSaveName}>
                <Text style={styles.nameSaveText}>Enregistrer</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={[styles.headerTitle, { color: colors.text }]}>Réglages</Text>
          <Text style={[styles.headerSubtitle, { color: colors.textSecondary }]}>Personnalisez votre expérience</Text>
        </View>

        <View style={[styles.profileCard, { backgroundColor: colors.surface, borderColor: colors.glassBorder }]}>
          <View style={[styles.avatar, { backgroundColor: isDark ? 'rgba(45, 212, 191, 0.12)' : 'rgba(13, 148, 136, 0.1)' }]}>
            {isPremium ? <Crown size={32} color={colors.accent} /> : <User size={32} color={colors.primary} />}
          </View>
          <View style={styles.profileInfo}>
            <Text style={[styles.profileName, { color: colors.text }]}>{username}</Text>
            {isPremium ? (
              <View style={[styles.premiumBadge, { backgroundColor: colors.accent }]}>
                <Crown size={12} color="#000000" />
                <Text style={styles.premiumBadgeText}>Membre Gold</Text>
              </View>
            ) : (
              <Text style={[styles.profileEmail, { color: colors.textMuted }]}>Plan Gratuit</Text>
            )}
          </View>
          <TouchableOpacity
            style={[styles.editButton, { backgroundColor: colors.surfaceLight }]}
            onPress={() => { setEditName(username); setShowNameEditor(true); }}
          >
            <Edit3 size={14} color={colors.text} />
            <Text style={[styles.editButtonText, { color: colors.text }]}>Modifier</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textMuted }]}>Apparence</Text>
          <View style={[styles.sectionCard, { backgroundColor: colors.surface, borderColor: colors.cardBorder }]}>
            <TouchableOpacity style={[styles.settingItem, { borderBottomColor: colors.cardBorder }]} onPress={handleThemeToggle}>
              <View style={[styles.settingIcon, { backgroundColor: isDark ? 'rgba(45, 212, 191, 0.08)' : 'rgba(13, 148, 136, 0.08)' }]}>
                {isDark ? <Moon size={20} color={colors.primary} /> : <Sun size={20} color={colors.primary} />}
              </View>
              <View style={styles.settingContent}>
                <Text style={[styles.settingTitle, { color: colors.text }]}>Thème</Text>
                <Text style={[styles.settingSubtitle, { color: colors.textMuted }]}>{isDark ? 'OLED Noir' : 'Clair Premium'}</Text>
              </View>
              <View style={[styles.themeToggle, { backgroundColor: isDark ? colors.surfaceLight : colors.primary }]}>
                <Text style={[styles.themeToggleText, { color: isDark ? colors.textSecondary : '#000' }]}>
                  {isDark ? '🌙' : '☀️'}
                </Text>
              </View>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textMuted }]}>Préférences</Text>
          <View style={[styles.sectionCard, { backgroundColor: colors.surface, borderColor: colors.cardBorder }]}>
            <SettingItem
              icon={<Clock size={20} color={colors.primary} />}
              title="Durée par défaut"
              subtitle={`${defaultDuration} minutes`}
              onPress={() => setShowDurationPicker(true)}
              colors={colors}
              isDark={isDark}
            />
            <SettingItem
              icon={<Zap size={20} color={colors.accent} />}
              title="Mode Focus Strict"
              subtitle="Échoue si vous quittez l'app"
              hasSwitch
              value={strictModeEnabled}
              onValueChange={handleStrictToggle}
              colors={colors}
              isDark={isDark}
            />
            <SettingItem
              icon={<Bell size={20} color={colors.primary} />}
              title="Rappels programmés"
              subtitle="Notifications de session"
              hasSwitch
              value={notificationsEnabled}
              onValueChange={(v) => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); toggleNotifications(v); }}
              colors={colors}
              isDark={isDark}
            />
            <SettingItem
              icon={<Volume2 size={20} color={colors.primary} />}
              title="Sons"
              subtitle="Effets sonores et ambiances"
              hasSwitch
              value={soundsEnabled}
              onValueChange={(v) => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); toggleSounds(v); }}
              showArrow={false}
              colors={colors}
              isDark={isDark}
            />
          </View>
        </View>

        {!isPremium && (
          <TouchableOpacity
            style={[styles.upgradeCard, { borderColor: isDark ? 'rgba(245, 158, 11, 0.25)' : 'rgba(217, 119, 6, 0.2)', backgroundColor: isDark ? 'rgba(245, 158, 11, 0.06)' : 'rgba(217, 119, 6, 0.04)' }]}
            onPress={openPaywall}
            activeOpacity={0.8}
          >
            <View style={styles.upgradeContent}>
              <View style={[styles.upgradeIconContainer, { backgroundColor: isDark ? 'rgba(245, 158, 11, 0.12)' : 'rgba(217, 119, 6, 0.1)' }]}>
                <Crown size={24} color={colors.accent} />
              </View>
              <View style={styles.upgradeTextBlock}>
                <Text style={[styles.upgradeTitle, { color: colors.text }]}>Passez à FocusFlow Pro</Text>
                <Text style={[styles.upgradeSubtitle, { color: colors.textMuted }]}>IA illimitée, thèmes, classement complet</Text>
              </View>
              <ChevronRight size={20} color={colors.accent} />
            </View>
          </TouchableOpacity>
        )}

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textMuted }]}>Contenu</Text>
          <View style={[styles.sectionCard, { backgroundColor: colors.surface, borderColor: colors.cardBorder }]}>
            <SettingItem
              icon={<Compass size={20} color={colors.primary} />}
              title="Découvrir"
              subtitle="Programmes et articles"
              showArrow
              onPress={() => router.push('/(tabs)/discover')}
              colors={colors}
              isDark={isDark}
            />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textMuted }]}>Avancé</Text>
          <View style={[styles.sectionCard, { backgroundColor: colors.surface, borderColor: colors.cardBorder }]}>
            <SettingItem icon={<Shield size={20} color={colors.primary} />} title="Données et confidentialité" showArrow colors={colors} isDark={isDark} />
            <SettingItem icon={<HelpCircle size={20} color={colors.primary} />} title="Aide et support" showArrow colors={colors} isDark={isDark} />
            <SettingItem icon={<Info size={20} color={colors.primary} />} title="Version" subtitle="5.0.0 — Édition Diamant" showArrow={false} colors={colors} isDark={isDark} />
          </View>
        </View>

        <View style={styles.footer}>
          <Text style={[styles.footerText, { color: colors.textMuted }]}>FocusFlow v5.0</Text>
          <Text style={[styles.footerSubtext, { color: colors.textMuted }]}>Récupérez votre concentration</Text>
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
  profileCard: { flexDirection: 'row', alignItems: 'center', padding: 20, borderWidth: 1, borderRadius: 20, marginBottom: 24 },
  avatar: { width: 56, height: 56, borderRadius: 28, justifyContent: 'center', alignItems: 'center' },
  profileInfo: { flex: 1, marginLeft: 16 },
  profileName: { fontSize: 17, fontWeight: '600' as const },
  profileEmail: { fontSize: 14, marginTop: 2 },
  premiumBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8, marginTop: 4 },
  premiumBadgeText: { fontSize: 11, fontWeight: '700' as const, color: '#000000' },
  editButton: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 8, paddingHorizontal: 14, borderRadius: 20 },
  editButtonText: { fontSize: 13, fontWeight: '600' as const },
  section: { marginBottom: 24 },
  sectionTitle: { fontSize: 13, fontWeight: '600' as const, textTransform: 'uppercase' as const, letterSpacing: 1, marginBottom: 12, marginLeft: 4 },
  sectionCard: { borderRadius: 16, borderWidth: 1, overflow: 'hidden' },
  settingItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14, paddingHorizontal: 16, borderBottomWidth: 1 },
  settingIcon: { width: 36, height: 36, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  settingContent: { flex: 1, marginLeft: 14 },
  settingTitle: { fontSize: 15, fontWeight: '500' as const },
  settingSubtitle: { fontSize: 13, marginTop: 2 },
  themeToggle: { width: 40, height: 40, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  themeToggleText: { fontSize: 18 },
  upgradeCard: { marginBottom: 24, borderRadius: 16, borderWidth: 1 },
  upgradeContent: { flexDirection: 'row', alignItems: 'center', padding: 16, gap: 14 },
  upgradeIconContainer: { width: 44, height: 44, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  upgradeTextBlock: { flex: 1 },
  upgradeTitle: { fontSize: 15, fontWeight: '600' as const },
  upgradeSubtitle: { fontSize: 12, marginTop: 2 },
  footer: { alignItems: 'center', marginTop: 20, marginBottom: 40 },
  footerText: { fontSize: 14 },
  footerSubtext: { fontSize: 12, marginTop: 4, opacity: 0.7 },

  modalOverlay: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.7)', padding: 24 },
  pickerModal: { width: '100%', maxWidth: 360, borderRadius: 24, padding: 28 },
  pickerTitle: { fontSize: 22, fontWeight: '700' as const, marginBottom: 6 },
  pickerSubtitle: { fontSize: 14, marginBottom: 24 },
  durationOptions: { flexDirection: 'row', gap: 12, marginBottom: 24 },
  durationOption: { flex: 1, alignItems: 'center', paddingVertical: 20, borderRadius: 16, borderWidth: 1.5 },
  durationNum: { fontSize: 28, fontWeight: '700' as const },
  durationLabel: { fontSize: 13, marginTop: 2, fontWeight: '500' as const },
  pickerClose: { paddingVertical: 14, borderRadius: 14, alignItems: 'center' },
  pickerCloseText: { fontSize: 15, fontWeight: '600' as const },

  nameInput: { fontSize: 16, padding: 16, borderRadius: 14, borderWidth: 1, marginBottom: 20 },
  nameActions: { flexDirection: 'row', gap: 12 },
  nameCancelBtn: { flex: 1, paddingVertical: 14, borderRadius: 14, alignItems: 'center' },
  nameCancelText: { fontSize: 15, fontWeight: '600' as const },
  nameSaveBtn: { flex: 1, paddingVertical: 14, borderRadius: 14, alignItems: 'center' },
  nameSaveText: { fontSize: 15, fontWeight: '700' as const, color: '#050B14' },
});
