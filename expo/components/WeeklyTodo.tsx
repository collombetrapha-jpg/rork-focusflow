import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput } from 'react-native';
import { CheckCircle2, Circle, Plus, Trash2, ListChecks } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { useTheme } from '@/lib/themeContext';
import type { WeeklyGoal } from '@/mocks/sessionHistory';

interface WeeklyTodoProps {
  goals: WeeklyGoal[];
  onAdd: (title: string) => void;
  onToggle: (id: string) => void;
  onRemove: (id: string) => void;
}

export default function WeeklyTodo({ goals, onAdd, onToggle, onRemove }: WeeklyTodoProps) {
  const { colors, isDark } = useTheme();
  const [showInput, setShowInput] = useState(false);
  const [inputText, setInputText] = useState('');

  const completedCount = goals.filter(g => g.completed).length;

  const handleAdd = () => {
    if (!inputText.trim()) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onAdd(inputText.trim());
    setInputText('');
    setShowInput(false);
  };

  const handleToggle = (id: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onToggle(id);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.surface, borderColor: colors.cardBorder }]}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <ListChecks size={18} color={colors.primary} />
          <Text style={[styles.headerTitle, { color: colors.text }]}>Objectifs de la Semaine</Text>
        </View>
        <Text style={[styles.counter, { color: colors.primary }]}>{completedCount}/{goals.length}</Text>
      </View>

      {goals.length > 0 && (
        <View style={[styles.progressBar, { backgroundColor: isDark ? 'rgba(45, 212, 191, 0.1)' : 'rgba(13, 148, 136, 0.08)' }]}>
          <View style={[styles.progressFill, { backgroundColor: colors.primary, width: `${goals.length > 0 ? (completedCount / goals.length) * 100 : 0}%` }]} />
        </View>
      )}

      <View style={styles.goalsList}>
        {goals.map((goal) => (
          <View key={goal.id} style={[styles.goalItem, { borderBottomColor: isDark ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.04)' }]}>
            <TouchableOpacity style={styles.checkbox} onPress={() => handleToggle(goal.id)}>
              {goal.completed ? <CheckCircle2 size={22} color={colors.primary} /> : <Circle size={22} color={colors.textMuted} />}
            </TouchableOpacity>
            <Text style={[styles.goalText, { color: colors.text }, goal.completed && { color: colors.textMuted, textDecorationLine: 'line-through' }]} numberOfLines={2}>{goal.title}</Text>
            <TouchableOpacity style={styles.removeButton} onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); onRemove(goal.id); }}>
              <Trash2 size={14} color={colors.textMuted} />
            </TouchableOpacity>
          </View>
        ))}
      </View>

      {showInput ? (
        <View style={styles.inputRow}>
          <TextInput
            style={[styles.input, { backgroundColor: isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.03)', color: colors.text }]}
            placeholder="Nouvel objectif..."
            placeholderTextColor={colors.textMuted}
            value={inputText}
            onChangeText={setInputText}
            autoFocus
            onSubmitEditing={handleAdd}
            returnKeyType="done"
          />
          <TouchableOpacity style={[styles.addConfirm, { backgroundColor: colors.primary }]} onPress={handleAdd}>
            <Text style={styles.addConfirmText}>OK</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <TouchableOpacity style={[styles.addButton, { borderColor: colors.glassBorder }]} onPress={() => setShowInput(true)}>
          <Plus size={16} color={colors.primary} />
          <Text style={[styles.addButtonText, { color: colors.primary }]}>Ajouter un objectif</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { borderRadius: 20, padding: 20, borderWidth: 1 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  headerTitle: { fontSize: 16, fontWeight: '600' as const },
  counter: { fontSize: 14, fontWeight: '600' as const },
  progressBar: { height: 4, borderRadius: 2, overflow: 'hidden', marginBottom: 16 },
  progressFill: { height: '100%', borderRadius: 2 },
  goalsList: { gap: 4 },
  goalItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, gap: 12, borderBottomWidth: 1 },
  checkbox: { padding: 2 },
  goalText: { flex: 1, fontSize: 14, lineHeight: 20 },
  removeButton: { padding: 6 },
  inputRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 12 },
  input: { flex: 1, height: 42, borderRadius: 10, paddingHorizontal: 14, fontSize: 14 },
  addConfirm: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: 10 },
  addConfirmText: { fontSize: 14, fontWeight: '600' as const, color: '#000' },
  addButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 12, marginTop: 8, borderRadius: 10, borderWidth: 1, borderStyle: 'dashed' },
  addButtonText: { fontSize: 13, fontWeight: '500' as const },
});
