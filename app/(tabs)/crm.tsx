import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  Animated,
  Modal,
  ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { useTextGeneration } from '@fastshot/ai';
import { GlassCard } from '../../components/GlassCard';
import { Colors, Spacing, Typography, BorderRadius } from '../../constants/theme';
import { loadClients, saveClients, loadTasks, saveTasks } from '../../utils/storage';
import { Client, Task, ClientStatus } from '../../types';

const { width } = Dimensions.get('window');
const PIPELINE_WIDTH = (width - Spacing.md * 4) / 3;

// Helper function to truncate name to first two words
const truncateName = (name: string): string => {
  const words = name.trim().split(/\s+/);
  return words.slice(0, 2).join(' ');
};

export default function CRM() {
  const [clients, setClients] = useState<Client[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [activeTab, setActiveTab] = useState<'pipeline' | 'tasks'>('pipeline');
  const [showAISuggestionModal, setShowAISuggestionModal] = useState(false);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [aiSuggestion, setAiSuggestion] = useState('');
  const { generateText, isLoading: isAILoading } = useTextGeneration();
  const [fadeAnim] = useState(new Animated.Value(0));

  useFocusEffect(
    useCallback(() => {
      loadData();
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }).start();
    }, [])
  );

  const loadData = async () => {
    const loadedClients = await loadClients();
    const loadedTasks = await loadTasks();

    // Initialize with sample data if empty
    if (loadedClients.length === 0) {
      const sampleClients: Client[] = [
        {
          id: '1',
          name: 'John Alexander Smith',
          email: 'john@example.com',
          phone: '+1 234 567 8900',
          company: 'Tech Corp',
          dealValue: 15000,
          status: 'lead',
          notes: 'Interested in premium package',
          createdAt: new Date(),
        },
        {
          id: '2',
          name: 'Sarah Marie Johnson',
          email: 'sarah@startup.com',
          phone: '+1 345 678 9012',
          company: 'Startup Inc',
          dealValue: 25000,
          status: 'lead',
          notes: 'Looking for enterprise solution',
          createdAt: new Date(),
        },
        {
          id: '3',
          name: 'Michael David Chen',
          email: 'michael@enterprise.com',
          phone: '+1 456 789 0123',
          company: 'Enterprise Ltd',
          dealValue: 50000,
          status: 'in_progress',
          notes: 'Negotiating contract terms',
          createdAt: new Date(),
        },
        {
          id: '4',
          name: 'Emily Rose Wilson',
          email: 'emily@design.com',
          phone: '+1 567 890 1234',
          company: 'Design Studio',
          dealValue: 18000,
          status: 'in_progress',
          notes: 'Reviewing proposal',
          createdAt: new Date(),
        },
        {
          id: '5',
          name: 'James Robert Brown',
          email: 'james@finance.com',
          phone: '+1 678 901 2345',
          company: 'Finance Pro',
          dealValue: 75000,
          status: 'completed',
          notes: 'Project delivered successfully',
          createdAt: new Date(),
        },
      ];
      setClients(sampleClients);
      await saveClients(sampleClients);
    } else {
      setClients(loadedClients);
    }

    // Initialize with sample tasks if empty
    if (loadedTasks.length === 0) {
      const sampleTasks: Task[] = [
        {
          id: '1',
          title: 'Send Contract to Client A',
          description: 'Prepare and send the final contract for review',
          priority: 'high',
          completed: false,
          clientId: '1',
          createdAt: new Date(),
        },
        {
          id: '2',
          title: 'Schedule Kickoff Meeting',
          description: 'Set up initial meeting with new client team',
          priority: 'medium',
          completed: false,
          clientId: '3',
          createdAt: new Date(),
        },
        {
          id: '3',
          title: 'Follow up on Lead B',
          description: 'Send follow-up email to interested prospect',
          priority: 'low',
          completed: false,
          clientId: '2',
          createdAt: new Date(),
        },
      ];
      setTasks(sampleTasks);
      await saveTasks(sampleTasks);
    } else {
      setTasks(loadedTasks);
    }
  };

  const getClientsByStatus = (status: ClientStatus) => {
    return clients.filter(c => c.status === status);
  };

  const handleClientPress = (client: Client) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push({
      pathname: '/client-details',
      params: { clientId: client.id },
    });
  };

  const handleTaskPress = (task: Task) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push({
      pathname: '/task-details',
      params: { taskId: task.id },
    });
  };

  const handleAISuggestNote = async (task: Task) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setSelectedTask(task);
    setShowAISuggestionModal(true);
    setAiSuggestion('');

    try {
      const response = await generateText(
        `You are a professional CRM assistant. Generate a brief, actionable note suggestion for the following task: "${task.title}".
        Task description: "${task.description}".
        Priority: ${task.priority}.
        Keep the suggestion concise (2-3 sentences) and focused on actionable next steps.`
      );
      if (response) {
        setAiSuggestion(response);
      }
    } catch (error) {
      setAiSuggestion('Unable to generate suggestion. Please try again.');
    }
  };

  const getHighPriorityTasks = () => {
    return tasks.filter(t => !t.completed && t.priority === 'high');
  };

  const getMediumPriorityTasks = () => {
    return tasks.filter(t => !t.completed && t.priority === 'medium');
  };

  const getLowPriorityTasks = () => {
    return tasks.filter(t => !t.completed && t.priority === 'low');
  };

  const getPipelineStats = () => {
    const leads = getClientsByStatus('lead');
    const inProgress = getClientsByStatus('in_progress');
    const completed = getClientsByStatus('completed');

    return {
      leads: leads.length,
      inProgress: inProgress.length,
      completed: completed.length,
      totalValue: clients.reduce((sum, c) => sum + c.dealValue, 0),
    };
  };

  const stats = getPipelineStats();

  return (
    <LinearGradient colors={[Colors.darkCharcoal, Colors.charcoal]} style={styles.container}>
      <Animated.View style={{ flex: 1, opacity: fadeAnim }}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          {/* Header */}
          <View style={styles.header}>
            <View>
              <Text style={styles.title}>CRM & Tasks</Text>
              <Text style={styles.subtitle}>Business Suite</Text>
            </View>
            <TouchableOpacity
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                router.push('/ai-assistant');
              }}
            >
              <LinearGradient
                colors={[Colors.glassDark, Colors.glassLight]}
                style={styles.aiButton}
              >
                <Ionicons name="sparkles" size={22} color={Colors.gold} />
              </LinearGradient>
            </TouchableOpacity>
          </View>

          {/* Pipeline Summary Stats */}
          <View style={styles.statsRow}>
            <GlassCard style={styles.statCard}>
              <Text style={styles.statValue}>${(stats.totalValue / 1000).toFixed(0)}K</Text>
              <Text style={styles.statLabel}>Total Pipeline</Text>
            </GlassCard>
            <GlassCard style={styles.statCard}>
              <Text style={styles.statValue}>{clients.length}</Text>
              <Text style={styles.statLabel}>Total Clients</Text>
            </GlassCard>
            <GlassCard style={styles.statCard}>
              <Text style={styles.statValue}>{tasks.filter(t => !t.completed).length}</Text>
              <Text style={styles.statLabel}>Open Tasks</Text>
            </GlassCard>
          </View>

          {/* Tab Selector */}
          <GlassCard style={styles.tabSelector}>
            <View style={styles.tabContainer}>
              <TouchableOpacity
                style={[styles.tab, activeTab === 'pipeline' && styles.tabActive]}
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  setActiveTab('pipeline');
                }}
              >
                <Ionicons
                  name="git-branch"
                  size={18}
                  color={activeTab === 'pipeline' ? Colors.textPrimary : Colors.textMuted}
                />
                <Text style={[styles.tabText, activeTab === 'pipeline' && styles.tabTextActive]}>
                  Client Pipeline
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.tab, activeTab === 'tasks' && styles.tabActive]}
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  setActiveTab('tasks');
                }}
              >
                <Ionicons
                  name="checkbox"
                  size={18}
                  color={activeTab === 'tasks' ? Colors.textPrimary : Colors.textMuted}
                />
                <Text style={[styles.tabText, activeTab === 'tasks' && styles.tabTextActive]}>
                  Task List
                </Text>
              </TouchableOpacity>
            </View>
          </GlassCard>

          {activeTab === 'pipeline' ? (
            <>
              {/* Pipeline View */}
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.pipelineScroll}
              >
                {/* Leads Column */}
                <View style={styles.pipelineColumn}>
                  <View style={styles.pipelineHeader}>
                    <View style={styles.pipelineTitleRow}>
                      <View style={[styles.pipelineIndicator, { backgroundColor: Colors.warning }]} />
                      <Text style={styles.pipelineTitle}>Leads</Text>
                    </View>
                    <View style={styles.pipelineBadge}>
                      <Text style={styles.pipelineBadgeText}>
                        {getClientsByStatus('lead').length}
                      </Text>
                    </View>
                  </View>
                  <View style={styles.pipelineColumnContent}>
                    {getClientsByStatus('lead').map(client => (
                      <ClientCard
                        key={client.id}
                        client={client}
                        onPress={() => handleClientPress(client)}
                      />
                    ))}
                    {getClientsByStatus('lead').length === 0 && (
                      <View style={styles.emptyColumn}>
                        <Ionicons name="person-add-outline" size={32} color={Colors.textMuted} />
                        <Text style={styles.emptyColumnText}>No leads yet</Text>
                      </View>
                    )}
                  </View>
                </View>

                {/* In Progress Column */}
                <View style={styles.pipelineColumn}>
                  <View style={styles.pipelineHeader}>
                    <View style={styles.pipelineTitleRow}>
                      <View style={[styles.pipelineIndicator, { backgroundColor: Colors.info }]} />
                      <Text style={styles.pipelineTitle}>In Progress</Text>
                    </View>
                    <View style={styles.pipelineBadge}>
                      <Text style={styles.pipelineBadgeText}>
                        {getClientsByStatus('in_progress').length}
                      </Text>
                    </View>
                  </View>
                  <View style={styles.pipelineColumnContent}>
                    {getClientsByStatus('in_progress').map(client => (
                      <ClientCard
                        key={client.id}
                        client={client}
                        onPress={() => handleClientPress(client)}
                      />
                    ))}
                    {getClientsByStatus('in_progress').length === 0 && (
                      <View style={styles.emptyColumn}>
                        <Ionicons name="hourglass-outline" size={32} color={Colors.textMuted} />
                        <Text style={styles.emptyColumnText}>No active deals</Text>
                      </View>
                    )}
                  </View>
                </View>

                {/* Completed Column */}
                <View style={styles.pipelineColumn}>
                  <View style={styles.pipelineHeader}>
                    <View style={styles.pipelineTitleRow}>
                      <View style={[styles.pipelineIndicator, { backgroundColor: Colors.success }]} />
                      <Text style={styles.pipelineTitle}>Completed</Text>
                    </View>
                    <View style={[styles.pipelineBadge, styles.completedBadge]}>
                      <Text style={styles.pipelineBadgeText}>
                        {getClientsByStatus('completed').length}
                      </Text>
                    </View>
                  </View>
                  <View style={styles.pipelineColumnContent}>
                    {getClientsByStatus('completed').map(client => (
                      <ClientCard
                        key={client.id}
                        client={client}
                        onPress={() => handleClientPress(client)}
                        isCompleted
                      />
                    ))}
                    {getClientsByStatus('completed').length === 0 && (
                      <View style={styles.emptyColumn}>
                        <Ionicons name="checkmark-circle-outline" size={32} color={Colors.textMuted} />
                        <Text style={styles.emptyColumnText}>No completions</Text>
                      </View>
                    )}
                  </View>
                </View>
              </ScrollView>
            </>
          ) : (
            <>
              {/* Task List View */}
              {getHighPriorityTasks().length > 0 && (
                <View style={styles.section}>
                  <View style={styles.sectionHeader}>
                    <View style={[styles.priorityDot, { backgroundColor: Colors.danger }]} />
                    <Text style={styles.sectionTitle}>High Priority</Text>
                    <View style={styles.taskCountBadge}>
                      <Text style={styles.taskCountText}>{getHighPriorityTasks().length}</Text>
                    </View>
                  </View>
                  <GlassCard>
                    {getHighPriorityTasks().map((task, index) => (
                      <React.Fragment key={task.id}>
                        {index > 0 && <View style={styles.divider} />}
                        <TaskItem
                          task={task}
                          onPress={() => handleTaskPress(task)}
                          onAISuggest={() => handleAISuggestNote(task)}
                        />
                      </React.Fragment>
                    ))}
                  </GlassCard>
                </View>
              )}

              {getMediumPriorityTasks().length > 0 && (
                <View style={styles.section}>
                  <View style={styles.sectionHeader}>
                    <View style={[styles.priorityDot, { backgroundColor: Colors.warning }]} />
                    <Text style={styles.sectionTitle}>Medium Priority</Text>
                    <View style={styles.taskCountBadge}>
                      <Text style={styles.taskCountText}>{getMediumPriorityTasks().length}</Text>
                    </View>
                  </View>
                  <GlassCard>
                    {getMediumPriorityTasks().map((task, index) => (
                      <React.Fragment key={task.id}>
                        {index > 0 && <View style={styles.divider} />}
                        <TaskItem
                          task={task}
                          onPress={() => handleTaskPress(task)}
                          onAISuggest={() => handleAISuggestNote(task)}
                        />
                      </React.Fragment>
                    ))}
                  </GlassCard>
                </View>
              )}

              {getLowPriorityTasks().length > 0 && (
                <View style={styles.section}>
                  <View style={styles.sectionHeader}>
                    <View style={[styles.priorityDot, { backgroundColor: Colors.mint }]} />
                    <Text style={styles.sectionTitle}>Low Priority</Text>
                    <View style={styles.taskCountBadge}>
                      <Text style={styles.taskCountText}>{getLowPriorityTasks().length}</Text>
                    </View>
                  </View>
                  <GlassCard>
                    {getLowPriorityTasks().map((task, index) => (
                      <React.Fragment key={task.id}>
                        {index > 0 && <View style={styles.divider} />}
                        <TaskItem
                          task={task}
                          onPress={() => handleTaskPress(task)}
                          onAISuggest={() => handleAISuggestNote(task)}
                        />
                      </React.Fragment>
                    ))}
                  </GlassCard>
                </View>
              )}

              {tasks.filter(t => !t.completed).length === 0 && (
                <GlassCard style={styles.emptyState}>
                  <Ionicons name="checkmark-done-circle" size={48} color={Colors.mint} />
                  <Text style={styles.emptyStateTitle}>All caught up!</Text>
                  <Text style={styles.emptyStateText}>No pending tasks</Text>
                </GlassCard>
              )}

              {/* Quick AI Actions */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Quick Actions</Text>
                <TouchableOpacity
                  onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                    router.push('/ai-assistant');
                  }}
                  activeOpacity={0.7}
                >
                  <GlassCard style={styles.aiActionCard}>
                    <LinearGradient
                      colors={[Colors.glassLight, 'transparent']}
                      style={styles.aiActionGradient}
                    >
                      <View style={styles.aiActionIcon}>
                        <Ionicons name="sparkles" size={24} color={Colors.gold} />
                      </View>
                      <View style={styles.aiActionContent}>
                        <Text style={styles.aiActionTitle}>Draft Email with AI</Text>
                        <Text style={styles.aiActionSubtitle}>Generate professional client emails</Text>
                      </View>
                      <Ionicons name="chevron-forward" size={20} color={Colors.textMuted} />
                    </LinearGradient>
                  </GlassCard>
                </TouchableOpacity>
              </View>
            </>
          )}

          <View style={{ height: 100 }} />
        </ScrollView>
      </Animated.View>

      {/* AI Suggestion Modal */}
      <Modal
        visible={showAISuggestionModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowAISuggestionModal(false)}
      >
        <View style={styles.modalOverlay}>
          <GlassCard style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <View style={styles.modalTitleRow}>
                <Ionicons name="sparkles" size={20} color={Colors.gold} />
                <Text style={styles.modalTitle}>AI Suggestion</Text>
              </View>
              <TouchableOpacity onPress={() => setShowAISuggestionModal(false)}>
                <Ionicons name="close" size={24} color={Colors.textPrimary} />
              </TouchableOpacity>
            </View>

            {selectedTask && (
              <View style={styles.modalTaskInfo}>
                <Text style={styles.modalTaskTitle}>{selectedTask.title}</Text>
              </View>
            )}

            <View style={styles.suggestionContainer}>
              {isAILoading ? (
                <View style={styles.loadingContainer}>
                  <ActivityIndicator color={Colors.mint} size="large" />
                  <Text style={styles.loadingText}>Generating suggestion...</Text>
                </View>
              ) : (
                <View style={styles.suggestionBox}>
                  <Text style={styles.suggestionLabel}>Suggested Note:</Text>
                  <Text style={styles.suggestionText}>{aiSuggestion}</Text>
                </View>
              )}
            </View>

            <TouchableOpacity
              style={styles.useSuggestionButton}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                setShowAISuggestionModal(false);
                router.push('/ai-assistant');
              }}
            >
              <LinearGradient
                colors={[Colors.emerald, Colors.emeraldLight]}
                style={styles.useSuggestionGradient}
              >
                <Text style={styles.useSuggestionText}>Open AI Assistant</Text>
              </LinearGradient>
            </TouchableOpacity>
          </GlassCard>
        </View>
      </Modal>
    </LinearGradient>
  );
}

interface ClientCardProps {
  client: Client;
  onPress: () => void;
  isCompleted?: boolean;
}

const ClientCard: React.FC<ClientCardProps> = ({ client, onPress, isCompleted }) => {
  const displayName = truncateName(client.name);
  const initials = client.name.split(' ').slice(0, 2).map(n => n[0]).join('');

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.7}>
      <View style={[styles.clientCard, isCompleted && styles.clientCardCompleted]}>
        <View style={styles.clientCardInner}>
          <View style={styles.clientHeader}>
            <LinearGradient
              colors={isCompleted ? [Colors.success, Colors.mint] : [Colors.emerald, Colors.emeraldLight]}
              style={styles.clientAvatar}
            >
              <Text style={styles.clientAvatarText}>{initials}</Text>
            </LinearGradient>
            <View style={styles.clientHeaderInfo}>
              <Text style={styles.clientName} numberOfLines={1}>{displayName}</Text>
              <Text style={styles.clientCompany} numberOfLines={1}>{client.company}</Text>
            </View>
          </View>
          <View style={styles.clientDeal}>
            <Text style={styles.clientDealLabel}>Deal Value</Text>
            <Text style={[styles.clientDealValue, isCompleted && styles.clientDealValueCompleted]}>
              ${client.dealValue.toLocaleString()}
            </Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
};

interface TaskItemProps {
  task: Task;
  onPress: () => void;
  onAISuggest: () => void;
}

const TaskItem: React.FC<TaskItemProps> = ({ task, onPress, onAISuggest }) => {
  const getPriorityColor = () => {
    switch (task.priority) {
      case 'high':
        return Colors.danger;
      case 'medium':
        return Colors.warning;
      case 'low':
        return Colors.mint;
    }
  };

  return (
    <View style={styles.taskItem}>
      <TouchableOpacity onPress={onPress} activeOpacity={0.7} style={styles.taskMainContent}>
        <View style={[styles.priorityIndicator, { backgroundColor: getPriorityColor() }]} />
        <View style={styles.taskInfo}>
          <Text style={styles.taskTitle}>{task.title}</Text>
          <Text style={styles.taskDescription} numberOfLines={1}>
            {task.description}
          </Text>
        </View>
      </TouchableOpacity>
      <TouchableOpacity onPress={onAISuggest} style={styles.aiSuggestButton} activeOpacity={0.7}>
        <Ionicons name="sparkles" size={16} color={Colors.gold} />
      </TouchableOpacity>
      <TouchableOpacity onPress={onPress} activeOpacity={0.7}>
        <Ionicons name="chevron-forward" size={20} color={Colors.textMuted} />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: 60,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.lg,
    paddingHorizontal: Spacing.md,
  },
  title: {
    ...Typography.h1,
    color: Colors.textPrimary,
  },
  subtitle: {
    ...Typography.caption,
    color: Colors.textMuted,
    marginTop: 2,
  },
  aiButton: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
    borderColor: Colors.glassBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statsRow: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.md,
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.sm,
  },
  statValue: {
    ...Typography.h3,
    color: Colors.mint,
    fontWeight: '700',
  },
  statLabel: {
    ...Typography.caption,
    color: Colors.textMuted,
    marginTop: 4,
  },
  tabSelector: {
    marginHorizontal: Spacing.md,
    marginBottom: Spacing.lg,
  },
  tabContainer: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.sm,
  },
  tabActive: {
    backgroundColor: Colors.emerald,
  },
  tabText: {
    ...Typography.bodySmall,
    color: Colors.textMuted,
    fontWeight: '600',
  },
  tabTextActive: {
    color: Colors.textPrimary,
  },
  pipelineScroll: {
    paddingHorizontal: Spacing.md,
    gap: Spacing.md,
  },
  pipelineColumn: {
    width: PIPELINE_WIDTH,
  },
  pipelineColumnContent: {
    minHeight: 200,
  },
  pipelineHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.md,
    paddingBottom: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.glassBorder,
  },
  pipelineTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  pipelineIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  pipelineTitle: {
    ...Typography.bodySmall,
    color: Colors.textPrimary,
    fontWeight: '600',
  },
  pipelineBadge: {
    backgroundColor: Colors.glassDark,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
    borderColor: Colors.glassBorder,
  },
  completedBadge: {
    backgroundColor: Colors.success + '30',
    borderColor: Colors.success,
  },
  pipelineBadgeText: {
    ...Typography.caption,
    color: Colors.textPrimary,
    fontWeight: '700',
  },
  emptyColumn: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.xl,
    opacity: 0.6,
  },
  emptyColumnText: {
    ...Typography.caption,
    color: Colors.textMuted,
    marginTop: Spacing.sm,
  },
  clientCard: {
    backgroundColor: Colors.glassDark,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.glassBorder,
    marginBottom: Spacing.sm,
    overflow: 'hidden',
  },
  clientCardCompleted: {
    borderColor: Colors.success + '50',
  },
  clientCardInner: {
    padding: Spacing.md,
  },
  clientHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  clientAvatar: {
    width: 36,
    height: 36,
    borderRadius: BorderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.sm,
  },
  clientAvatarText: {
    ...Typography.caption,
    color: Colors.textPrimary,
    fontWeight: '700',
  },
  clientHeaderInfo: {
    flex: 1,
  },
  clientName: {
    ...Typography.bodySmall,
    color: Colors.textPrimary,
    fontWeight: '600',
  },
  clientCompany: {
    ...Typography.caption,
    color: Colors.textMuted,
    marginTop: 1,
  },
  clientDeal: {
    backgroundColor: Colors.charcoalLight,
    borderRadius: BorderRadius.sm,
    padding: Spacing.sm,
  },
  clientDealLabel: {
    ...Typography.caption,
    color: Colors.textMuted,
    marginBottom: 2,
  },
  clientDealValue: {
    ...Typography.body,
    color: Colors.mint,
    fontWeight: '700',
  },
  clientDealValueCompleted: {
    color: Colors.success,
  },
  section: {
    paddingHorizontal: Spacing.md,
    marginBottom: Spacing.lg,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  priorityDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 8,
  },
  sectionTitle: {
    ...Typography.h3,
    color: Colors.textPrimary,
    flex: 1,
  },
  taskCountBadge: {
    backgroundColor: Colors.glassDark,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
    borderColor: Colors.glassBorder,
  },
  taskCountText: {
    ...Typography.caption,
    color: Colors.textPrimary,
    fontWeight: '600',
  },
  taskItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.md,
  },
  taskMainContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  priorityIndicator: {
    width: 4,
    height: 40,
    borderRadius: 2,
    marginRight: Spacing.md,
  },
  taskInfo: {
    flex: 1,
  },
  taskTitle: {
    ...Typography.body,
    color: Colors.textPrimary,
    fontWeight: '600',
    marginBottom: 4,
  },
  taskDescription: {
    ...Typography.caption,
    color: Colors.textSecondary,
  },
  aiSuggestButton: {
    width: 32,
    height: 32,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.glassDark,
    borderWidth: 1,
    borderColor: Colors.glassBorder,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.sm,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.glassBorder,
    marginVertical: Spacing.xs,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: Spacing.xl,
    marginHorizontal: Spacing.md,
  },
  emptyStateTitle: {
    ...Typography.h3,
    color: Colors.textPrimary,
    marginTop: Spacing.md,
  },
  emptyStateText: {
    ...Typography.body,
    color: Colors.textMuted,
    marginTop: Spacing.xs,
  },
  aiActionCard: {
    overflow: 'hidden',
    padding: 0,
  },
  aiActionGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
  },
  aiActionIcon: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.glassDark,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.glassBorder,
  },
  aiActionContent: {
    flex: 1,
  },
  aiActionTitle: {
    ...Typography.body,
    color: Colors.textPrimary,
    fontWeight: '600',
  },
  aiActionSubtitle: {
    ...Typography.caption,
    color: Colors.textMuted,
    marginTop: 2,
  },
  // Modal styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.md,
  },
  modalContent: {
    width: '100%',
    maxWidth: 400,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  modalTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  modalTitle: {
    ...Typography.h3,
    color: Colors.textPrimary,
  },
  modalTaskInfo: {
    backgroundColor: Colors.charcoalLight,
    padding: Spacing.md,
    borderRadius: BorderRadius.sm,
    marginBottom: Spacing.md,
  },
  modalTaskTitle: {
    ...Typography.body,
    color: Colors.textPrimary,
    fontWeight: '600',
  },
  suggestionContainer: {
    minHeight: 120,
  },
  loadingContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.xl,
  },
  loadingText: {
    ...Typography.body,
    color: Colors.textSecondary,
    marginTop: Spacing.md,
  },
  suggestionBox: {
    backgroundColor: Colors.charcoalLight,
    padding: Spacing.md,
    borderRadius: BorderRadius.sm,
    borderLeftWidth: 3,
    borderLeftColor: Colors.mint,
  },
  suggestionLabel: {
    ...Typography.caption,
    color: Colors.mint,
    marginBottom: Spacing.sm,
    fontWeight: '600',
  },
  suggestionText: {
    ...Typography.body,
    color: Colors.textPrimary,
    lineHeight: 22,
  },
  useSuggestionButton: {
    marginTop: Spacing.md,
    borderRadius: BorderRadius.md,
    overflow: 'hidden',
  },
  useSuggestionGradient: {
    paddingVertical: Spacing.md,
    alignItems: 'center',
  },
  useSuggestionText: {
    ...Typography.button,
    color: Colors.textPrimary,
  },
});
