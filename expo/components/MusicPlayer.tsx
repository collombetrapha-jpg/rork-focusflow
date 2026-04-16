import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { Volume2, VolumeX, Lock } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { useTheme } from '@/lib/themeContext';
import { AMBIENT_SOUNDS } from '@/mocks/sessionHistory';
import type { AmbientSoundId } from '@/mocks/sessionHistory';

interface MusicPlayerProps {
  activeSound: AmbientSoundId | null;
  isPlaying: boolean;
  onToggle: (soundId: AmbientSoundId) => void;
  isPremium: boolean;
}

export default function MusicPlayer({ activeSound, isPlaying, onToggle, isPremium }: MusicPlayerProps) {
  const { colors, isDark } = useTheme();

  const handlePress = (soundId: AmbientSoundId) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onToggle(soundId);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        {isPlaying ? <Volume2 size={16} color={colors.primary} /> : <VolumeX size={16} color={colors.textMuted} />}
        <Text style={[styles.headerTitle, { color: colors.textSecondary }]}>Ambiance Sonore</Text>
        {!isPremium && (
          <View style={[styles.premiumTag, { backgroundColor: colors.accent }]}>
            <Lock size={10} color="#000" />
            <Text style={styles.premiumTagText}>PRO</Text>
          </View>
        )}
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.soundsRow}>
        {AMBIENT_SOUNDS.map((sound) => {
          const isActive = activeSound === sound.id && isPlaying;
          return (
            <TouchableOpacity
              key={sound.id}
              style={[
                styles.soundChip,
                { backgroundColor: colors.surface, borderColor: colors.cardBorder },
                isActive && { backgroundColor: isDark ? 'rgba(45, 212, 191, 0.06)' : 'rgba(13, 148, 136, 0.06)', borderColor: sound.color },
              ]}
              onPress={() => handlePress(sound.id)}
              activeOpacity={0.7}
            >
              <Text style={styles.soundIcon}>{sound.icon}</Text>
              <Text style={[styles.soundName, { color: colors.textSecondary }, isActive && { color: sound.color }]}>{sound.name}</Text>
              {isActive && (
                <View style={styles.playingDots}>
                  <View style={[styles.dot, { backgroundColor: sound.color, height: 4 }]} />
                  <View style={[styles.dot, { backgroundColor: sound.color, height: 8 }]} />
                  <View style={[styles.dot, { backgroundColor: sound.color, height: 6 }]} />
                </View>
              )}
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 12 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  headerTitle: { fontSize: 13, fontWeight: '600' as const, flex: 1 },
  premiumTag: { flexDirection: 'row', alignItems: 'center', gap: 3, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6 },
  premiumTagText: { fontSize: 9, fontWeight: '700' as const, color: '#000' },
  soundsRow: { gap: 8, paddingRight: 4 },
  soundChip: { flexDirection: 'row', alignItems: 'center', gap: 6, borderWidth: 1, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10 },
  soundIcon: { fontSize: 16 },
  soundName: { fontSize: 12, fontWeight: '500' as const },
  playingDots: { flexDirection: 'row', alignItems: 'flex-end', gap: 2, marginLeft: 4 },
  dot: { width: 3, borderRadius: 1 },
});
