import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { GlassCard } from '../components/GlassCard';
import { GlassButton } from '../components/GlassButton';
import { Colors, Spacing, Typography, BorderRadius } from '../constants/theme';
import { useApp } from '../context/AppContext';

export default function TaskDetails() {
  const params = useLocalSearchParams();
  const taskId = params.id as string;
  const { getTaskById, getClientById, toggleTaskComplete, deleteTask, updateTask } = useApp();

  const task = getTaskById(taskId);
  const client = task?.clientId ? getClientById(task.clientId) : null;

  if (!task) {
    return (
      <LinearGradient colors={[Colors.darkCharcoal, Colors.charcoal]} style={styles.container}>
        <View style={styles.errorContainer}>
          <Ionicons name="alert-circle" size={64} color={Colors.danger} />
          <Text style={styles.errorText}>Task not found</Text>
          <GlassButton title="Go Back" onPress={() => router.back()} style={{ marginTop: 20 }} />
        </View>
      </LinearGradient>
    );
  }

  const getPriorityColor = () => {
    switch (task.priority) {
      case 'high':
        return Colors.danger;
      case 'medium':
        return Colors.warning;
      case 'low':
        return Colors.mint;
      default:
        return Colors.mint;
    }
  };

  const handleToggleComplete = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    await toggleTaskComplete(task.id);
    if (!task.completed) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
  };

  const handlePriorityChange = async (newPriority: 'high' | 'medium' | 'low') => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    await updateTask(task.id, { priority: newPriority });
  };

  const handleDelete = () => {
    Alert.alert(
      'Delete Task',
      'Are you sure you want to delete this task?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            await deleteTask(task.id);
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            router.back();
          },
        },
      ]
    );
  };

  const createdDate = new Date(task.createdAt);

  return (
    <LinearGradient colors={[Colors.darkCharcoal, Colors.charcoal]} style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={28} color={Colors.textPrimary} />
          </TouchableOpacity>
          <Text style={styles.title}>Task Details</Text>
          <TouchableOpacity onPress={handleDelete}>
            <Ionicons name="trash-outline" size={24} color={Colors.danger} />
          </TouchableOpacity>
        </View>

        {/* Task Info */}
        <GlassCard style={styles.section}>
          <View style={styles.taskHeader}>
            <View style={[styles.priorityBadge, { backgroundColor: getPriorityColor() }]}>
              <Text style={styles.priorityText}>
                {task.priority.toUpperCase()}
              </Text>
            </View>
            <View style={styles.completeToggle}>
              <Text style={styles.completeLabel}>
                {task.completed ? 'Completed' : 'Mark Complete'}
              </Text>
              <Switch
                value={task.completed}
                onValueChange={handleToggleComplete}
                trackColor={{ false: Colors.charcoalLight, true: Colors.mint }}
                thumbColor={Colors.textPrimary}
              />
            </View>
          </View>
          <Text style={[
            styles.taskTitle,
            task.completed && styles.taskTitleCompleted
          ]}>
            {task.title}
          </Text>
          {task.completed && (
            <View style={styles.completedBadge}>
              <Ionicons name="checkmark-circle" size={16} color={Colors.success} />
              <Text style={styles.completedText}>Task Completed</Text>
            </View>
          )}
        </GlassCard>

        {/* Description */}
        {task.description && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Description</Text>
            <GlassCard>
              <Text style={styles.description}>{task.description}</Text>
            </GlassCard>
          </View>
        )}

        {/* Details */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Details</Text>
          <GlassCard>
            <DetailRow
              icon="calendar"
              label="Created"
              value={createdDate.toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
              })}
            />
            {client && (
              <>
                <View style={styles.divider} />
                <TouchableOpacity
                  onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    router.push(`/client-details?id=${client.id}`);
                  }}
                >
                  <DetailRow
                    icon="person"
                    label="Related Client"
                    value={client.name}
                    showArrow
                  />
                </TouchableOpacity>
              </>
            )}
          </GlassCard>
        </View>

        {/* Priority Selection */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Priority</Text>
          <GlassCard>
            <View style={styles.priorityOptions}>
              {(['high', 'medium', 'low'] as const).map((priority) => {
                const color = priority === 'high' ? Colors.danger : priority === 'medium' ? Colors.warning : Colors.mint;
                const icon = priority === 'high' ? 'alert-circle' : priority === 'medium' ? 'time' : 'leaf';
                return (
                  <TouchableOpacity
                    key={priority}
                    style={[
                      styles.priorityOption,
                      task.priority === priority && styles.priorityOptionActive,
                      task.priority === priority && { borderColor: color },
                    ]}
                    onPress={() => handlePriorityChange(priority)}
                  >
                    <View style={[styles.priorityIcon, { backgroundColor: color + '20' }]}>
                      <Ionicons name={icon} size={20} color={color} />
                    </View>
                    <Text style={[
                      styles.priorityOptionText,
                      task.priority === priority && styles.priorityOptionTextActive
                    ]}>
                      {priority.charAt(0).toUpperCase() + priority.slice(1)}
                    </Text>
                    {task.priority === priority && (
                      <Ionicons name="checkmark" size={20} color={color} />
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>
          </GlassCard>
        </View>

        {/* AI Coming Soon Card */}
        <View style={styles.section}>
          <GlassCard style={styles.aiComingSoonCard}>
            <View style={styles.aiComingSoonContent}>
              <View style={styles.aiComingSoonIcon}>
                <Ionicons name="sparkles" size={24} color={Colors.gold} />
              </View>
              <View style={styles.aiComingSoonText}>
                <Text style={styles.aiComingSoonTitle}>AI Task Summary</Text>
                <Text style={styles.aiComingSoonSubtitle}>Coming Soon</Text>
              </View>
              <View style={styles.comingSoonBadge}>
                <Text style={styles.comingSoonBadgeText}>SOON</Text>
              </View>
            </View>
          </GlassCard>
        </View>

        {/* Actions */}
        <View style={styles.actions}>
          <GlassButton
            title="Delete Task"
            onPress={handleDelete}
            variant="danger"
            style={styles.actionButton}
          />
        </View>

        <View style={{ height: 50 }} />
      </ScrollView>
    </LinearGradient>
  );
}

interface DetailRowProps {
  icon: string;
  label: string;
  value: string;
  showArrow?: boolean;
}

const DetailRow: React.FC<DetailRowProps> = ({ icon, label, value, showArrow }) => {
  return (
    <View style={styles.detailRow}>
      <View style={styles.detailIcon}>
        <Ionicons name={icon as any} size={20} color={Colors.mint} />
      </View>
      <View style={styles.detailContent}>
        <Text style={styles.detailLabel}>{label}</Text>
        <Text style={styles.detailValue}>{value}</Text>
      </View>
      {showArrow && (
        <Ionicons name="chevron-forward" size={20} color={Colors.textMuted} />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: 60,
    paddingHorizontal: Spacing.md,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.xl,
  },
  errorText: {
    ...Typography.h3,
    color: Colors.textPrimary,
    marginTop: Spacing.md,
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
  taskHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  priorityBadge: {
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    borderRadius: BorderRadius.full,
  },
  priorityText: {
    ...Typography.caption,
    color: Colors.textPrimary,
    fontWeight: '700',
  },
  completeToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  completeLabel: {
    ...Typography.bodySmall,
    color: Colors.textSecondary,
    fontWeight: '600',
  },
  taskTitle: {
    ...Typography.h2,
    color: Colors.textPrimary,
    lineHeight: 30,
  },
  taskTitleCompleted: {
    textDecorationLine: 'line-through',
    color: Colors.textMuted,
  },
  completedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: Spacing.md,
    backgroundColor: Colors.success + '20',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    alignSelf: 'flex-start',
  },
  completedText: {
    ...Typography.bodySmall,
    color: Colors.success,
    fontWeight: '600',
  },
  sectionTitle: {
    ...Typography.h3,
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
  },
  description: {
    ...Typography.body,
    color: Colors.textPrimary,
    lineHeight: 24,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.md,
  },
  detailIcon: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.sm,
    backgroundColor: Colors.glassLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  detailContent: {
    flex: 1,
  },
  detailLabel: {
    ...Typography.caption,
    color: Colors.textMuted,
    marginBottom: 4,
  },
  detailValue: {
    ...Typography.body,
    color: Colors.textPrimary,
    fontWeight: '600',
  },
  divider: {
    height: 1,
    backgroundColor: Colors.glassBorder,
  },
  priorityOptions: {
    gap: Spacing.sm,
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
  priorityIcon: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  priorityOptionText: {
    ...Typography.body,
    color: Colors.textSecondary,
    fontWeight: '600',
    flex: 1,
  },
  priorityOptionTextActive: {
    color: Colors.textPrimary,
  },
  aiComingSoonCard: {
    padding: Spacing.md,
  },
  aiComingSoonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  aiComingSoonIcon: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.gold + '20',
    alignItems: 'center',
    justifyContent: 'center',
  },
  aiComingSoonText: {
    flex: 1,
  },
  aiComingSoonTitle: {
    ...Typography.body,
    color: Colors.textPrimary,
    fontWeight: '600',
  },
  aiComingSoonSubtitle: {
    ...Typography.caption,
    color: Colors.textMuted,
  },
  comingSoonBadge: {
    backgroundColor: Colors.gold + '20',
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
    borderColor: Colors.gold + '40',
  },
  comingSoonBadgeText: {
    ...Typography.caption,
    color: Colors.gold,
    fontWeight: '700',
    fontSize: 10,
  },
  actions: {
    gap: Spacing.md,
    marginTop: Spacing.md,
  },
  actionButton: {
    width: '100%',
  },
});
