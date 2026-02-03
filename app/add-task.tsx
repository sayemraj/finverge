import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  ScrollView,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { GlassCard } from '../components/GlassCard';
import { GlassButton } from '../components/GlassButton';
import { Colors, Spacing, Typography, BorderRadius } from '../constants/theme';
import { useApp } from '../context/AppContext';
import { TaskPriority } from '../types';

const PRIORITY_OPTIONS: { value: TaskPriority; label: string; color: string; icon: string }[] = [
  { value: 'high', label: 'High', color: Colors.danger, icon: 'alert-circle' },
  { value: 'medium', label: 'Medium', color: Colors.warning, icon: 'time' },
  { value: 'low', label: 'Low', color: Colors.mint, icon: 'leaf' },
];

export default function AddTask() {
  const { addTask, clients } = useApp();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [selectedClientId, setSelectedClientId] = useState<string | undefined>(undefined);
  const [loading, setLoading] = useState(false);

  const handlePrioritySelect = (selectedPriority: TaskPriority) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setPriority(selectedPriority);
  };

  const handleClientSelect = (clientId: string | undefined) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setSelectedClientId(clientId === selectedClientId ? undefined : clientId);
  };

  const validateForm = () => {
    if (!title.trim()) {
      Alert.alert('Required Field', 'Please enter task title');
      return false;
    }
    return true;
  };

  const handleSave = async () => {
    if (!validateForm()) return;

    setLoading(true);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    try {
      await addTask({
        title: title.trim(),
        description: description.trim(),
        priority,
        completed: false,
        clientId: selectedClientId,
      });

      Alert.alert('Success', 'Task added successfully!', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    } catch (error) {
      Alert.alert('Error', 'Failed to save task');
    } finally {
      setLoading(false);
    }
  };

  // Truncate name for display
  const truncateName = (name: string) => {
    const words = name.trim().split(/\s+/);
    return words.slice(0, 2).join(' ');
  };

  return (
    <LinearGradient colors={[Colors.darkCharcoal, Colors.charcoal]} style={styles.container}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity onPress={() => router.back()}>
              <Ionicons name="close" size={28} color={Colors.textPrimary} />
            </TouchableOpacity>
            <Text style={styles.title}>Add Task</Text>
            <View style={{ width: 28 }} />
          </View>

          {/* Form */}
          <GlassCard style={styles.section}>
            <Text style={styles.sectionTitle}>Task Details</Text>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Task Title *</Text>
              <TextInput
                style={styles.input}
                value={title}
                onChangeText={setTitle}
                placeholder="Enter task title"
                placeholderTextColor={Colors.textMuted}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Description</Text>
              <TextInput
                style={styles.descriptionInput}
                value={description}
                onChangeText={setDescription}
                placeholder="Add task description..."
                placeholderTextColor={Colors.textMuted}
                multiline
                numberOfLines={4}
                textAlignVertical="top"
              />
            </View>
          </GlassCard>

          <GlassCard style={styles.section}>
            <Text style={styles.sectionTitle}>Priority Level</Text>
            <View style={styles.priorityGrid}>
              {PRIORITY_OPTIONS.map((option) => (
                <TouchableOpacity
                  key={option.value}
                  style={[
                    styles.priorityOption,
                    priority === option.value && styles.priorityOptionActive,
                    priority === option.value && { borderColor: option.color },
                  ]}
                  onPress={() => handlePrioritySelect(option.value)}
                >
                  <View
                    style={[
                      styles.priorityIconContainer,
                      { backgroundColor: option.color + '20' },
                    ]}
                  >
                    <Ionicons name={option.icon as any} size={24} color={option.color} />
                  </View>
                  <Text
                    style={[
                      styles.priorityText,
                      priority === option.value && styles.priorityTextActive,
                    ]}
                  >
                    {option.label}
                  </Text>
                  {priority === option.value && (
                    <View style={styles.checkmark}>
                      <Ionicons name="checkmark-circle" size={20} color={option.color} />
                    </View>
                  )}
                </TouchableOpacity>
              ))}
            </View>
          </GlassCard>

          {clients.length > 0 && (
            <GlassCard style={styles.section}>
              <Text style={styles.sectionTitle}>Related Client (Optional)</Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.clientsScroll}
              >
                {clients.slice(0, 5).map((client) => (
                  <TouchableOpacity
                    key={client.id}
                    style={[
                      styles.clientChip,
                      selectedClientId === client.id && styles.clientChipActive,
                    ]}
                    onPress={() => handleClientSelect(client.id)}
                  >
                    <View style={styles.clientAvatar}>
                      <Text style={styles.clientAvatarText}>
                        {client.name.split(' ').slice(0, 2).map(n => n[0]).join('')}
                      </Text>
                    </View>
                    <Text
                      style={[
                        styles.clientChipText,
                        selectedClientId === client.id && styles.clientChipTextActive,
                      ]}
                      numberOfLines={1}
                    >
                      {truncateName(client.name)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </GlassCard>
          )}

          {/* Save Button */}
          <GlassButton
            title="Add Task"
            onPress={handleSave}
            loading={loading}
            disabled={loading}
            style={styles.saveButton}
          />

          <View style={{ height: 50 }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: 60,
    paddingHorizontal: Spacing.md,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  title: {
    ...Typography.h2,
    color: Colors.textPrimary,
  },
  section: {
    marginBottom: Spacing.md,
  },
  sectionTitle: {
    ...Typography.h3,
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
  },
  inputGroup: {
    marginBottom: Spacing.md,
  },
  label: {
    ...Typography.bodySmall,
    color: Colors.textSecondary,
    marginBottom: Spacing.sm,
    fontWeight: '600',
  },
  input: {
    ...Typography.body,
    color: Colors.textPrimary,
    backgroundColor: Colors.charcoalLight,
    borderRadius: BorderRadius.sm,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.glassBorder,
  },
  descriptionInput: {
    ...Typography.body,
    color: Colors.textPrimary,
    backgroundColor: Colors.charcoalLight,
    borderRadius: BorderRadius.sm,
    padding: Spacing.md,
    minHeight: 100,
    borderWidth: 1,
    borderColor: Colors.glassBorder,
  },
  priorityGrid: {
    gap: Spacing.md,
  },
  priorityOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.md,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.charcoalLight,
    borderWidth: 1,
    borderColor: Colors.glassBorder,
    gap: Spacing.md,
  },
  priorityOptionActive: {
    backgroundColor: Colors.glassDark,
    borderWidth: 2,
  },
  priorityIconContainer: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  priorityText: {
    ...Typography.body,
    color: Colors.textSecondary,
    fontWeight: '600',
    flex: 1,
  },
  priorityTextActive: {
    color: Colors.textPrimary,
  },
  checkmark: {
    marginLeft: 'auto',
  },
  clientsScroll: {
    gap: Spacing.sm,
  },
  clientChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.charcoalLight,
    borderWidth: 1,
    borderColor: Colors.glassBorder,
    gap: Spacing.sm,
  },
  clientChipActive: {
    backgroundColor: Colors.emerald,
    borderColor: Colors.mint,
  },
  clientAvatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: Colors.glassDark,
    alignItems: 'center',
    justifyContent: 'center',
  },
  clientAvatarText: {
    ...Typography.caption,
    color: Colors.textPrimary,
    fontWeight: '700',
    fontSize: 10,
  },
  clientChipText: {
    ...Typography.bodySmall,
    color: Colors.textSecondary,
    fontWeight: '600',
    maxWidth: 100,
  },
  clientChipTextActive: {
    color: Colors.textPrimary,
  },
  saveButton: {
    marginTop: Spacing.md,
  },
});
