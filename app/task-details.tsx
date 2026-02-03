import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { GlassCard } from '../components/GlassCard';
import { GlassButton } from '../components/GlassButton';
import { Colors, Spacing, Typography, BorderRadius } from '../constants/theme';

export default function TaskDetails() {
  const params = useLocalSearchParams();
  const [completed, setCompleted] = useState(false);

  // Mock task data
  const task = {
    title: 'Send Contract to Client A',
    description: 'Prepare and send the final contract to Client A for review and signature. Include payment terms and project timeline.',
    priority: 'high',
    dueDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
    clientName: 'John Smith',
  };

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

  const handleToggleComplete = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setCompleted(!completed);
  };

  const handleSummarizeWithAI = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    router.push('/ai-assistant');
  };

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
          <TouchableOpacity>
            <Ionicons name="ellipsis-horizontal" size={28} color={Colors.textPrimary} />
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
              <Text style={styles.completeLabel}>Complete</Text>
              <Switch
                value={completed}
                onValueChange={handleToggleComplete}
                trackColor={{ false: Colors.charcoalLight, true: Colors.mint }}
                thumbColor={Colors.textPrimary}
              />
            </View>
          </View>
          <Text style={styles.taskTitle}>{task.title}</Text>
        </GlassCard>

        {/* Description */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Description</Text>
          <GlassCard>
            <Text style={styles.description}>{task.description}</Text>
          </GlassCard>
        </View>

        {/* Details */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Details</Text>
          <GlassCard>
            <DetailRow
              icon="calendar"
              label="Due Date"
              value={task.dueDate.toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
              })}
            />
            <View style={styles.divider} />
            <DetailRow
              icon="person"
              label="Related Client"
              value={task.clientName}
            />
          </GlassCard>
        </View>

        {/* Actions */}
        <View style={styles.actions}>
          <GlassButton
            title="Summarize with AI"
            onPress={handleSummarizeWithAI}
            style={styles.actionButton}
          />
          <View style={styles.actionRow}>
            <GlassButton
              title="Edit"
              onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)}
              variant="secondary"
              style={styles.actionButtonHalf}
            />
            <GlassButton
              title="Delete"
              onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)}
              variant="danger"
              style={styles.actionButtonHalf}
            />
          </View>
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
}

const DetailRow: React.FC<DetailRowProps> = ({ icon, label, value }) => {
  return (
    <View style={styles.detailRow}>
      <View style={styles.detailIcon}>
        <Ionicons name={icon as any} size={20} color={Colors.mint} />
      </View>
      <View style={styles.detailContent}>
        <Text style={styles.detailLabel}>{label}</Text>
        <Text style={styles.detailValue}>{value}</Text>
      </View>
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
  actions: {
    gap: Spacing.md,
    marginTop: Spacing.md,
  },
  actionButton: {
    width: '100%',
  },
  actionRow: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  actionButtonHalf: {
    flex: 1,
  },
});
