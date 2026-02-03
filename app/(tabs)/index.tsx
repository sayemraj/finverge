import React, { useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Animated,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useFocusEffect } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { GlassCard } from '../../components/GlassCard';
import { Colors, Spacing, Typography, BorderRadius } from '../../constants/theme';
import { useApp } from '../../context/AppContext';

export default function Dashboard() {
  const {
    userProfile,
    getNetBalance,
    getMonthlySpend,
    getCategorySpending,
    getRecentTransactions,
    getBudgetAlerts,
    refreshData,
  } = useApp();

  const [scaleAnim] = React.useState(new Animated.Value(0));
  const [fadeAnim] = React.useState(new Animated.Value(0));

  useFocusEffect(
    useCallback(() => {
      refreshData();
      Animated.parallel([
        Animated.spring(scaleAnim, {
          toValue: 1,
          tension: 50,
          friction: 7,
          useNativeDriver: true,
        }),
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 400,
          useNativeDriver: true,
        }),
      ]).start();
    }, [])
  );

  const balance = getNetBalance();
  const monthlySpend = getMonthlySpend();
  const categorySpending = getCategorySpending();
  const recentTransactions = getRecentTransactions(4);
  const budgetAlerts = getBudgetAlerts();

  const topCategory = categorySpending[0]?.category || 'N/A';

  const handleAddTransaction = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    router.push('/transaction-logger');
  };

  const handleViewFinance = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push('/(tabs)/finance');
  };

  const handleAIAssistant = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push('/ai-assistant');
  };

  const getTransactionIcon = (category: string): string => {
    const iconMap: Record<string, string> = {
      Food: 'restaurant',
      Transport: 'car',
      Shopping: 'cart',
      Entertainment: 'game-controller',
      Bills: 'receipt',
      Health: 'medical',
      Salary: 'cash',
      Freelance: 'briefcase',
      Investment: 'trending-up',
      Gift: 'gift',
      Other: 'ellipsis-horizontal',
    };
    return iconMap[category] || 'ellipsis-horizontal';
  };

  return (
    <LinearGradient colors={[Colors.darkCharcoal, Colors.charcoal]} style={styles.container}>
      <Animated.ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        style={{ opacity: fadeAnim }}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Welcome back,</Text>
            <Text style={styles.userName}>{userProfile?.name || 'User'}</Text>
          </View>
          <TouchableOpacity onPress={handleAIAssistant}>
            <View style={styles.aiButton}>
              <Ionicons name="sparkles" size={24} color={Colors.gold} />
            </View>
          </TouchableOpacity>
        </View>

        {/* Net Balance Card */}
        <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
          <GlassCard style={styles.balanceCard}>
            <Text style={styles.balanceLabel}>Net Balance</Text>
            <Text style={[styles.balanceAmount, balance < 0 && styles.negativeBalance]}>
              ${Math.abs(balance).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </Text>
            <View style={styles.balanceSubInfo}>
              <View style={styles.balanceSubItem}>
                <Text style={styles.balanceSubLabel}>Monthly Spend</Text>
                <Text style={styles.balanceSubValue}>${monthlySpend.toLocaleString('en-US', { maximumFractionDigits: 0 })}</Text>
              </View>
              <View style={styles.balanceDivider} />
              <View style={styles.balanceSubItem}>
                <Text style={styles.balanceSubLabel}>Top Category</Text>
                <Text style={styles.balanceSubValue}>{topCategory}</Text>
              </View>
            </View>
          </GlassCard>
        </Animated.View>

        {/* Budget Alerts */}
        {budgetAlerts.length > 0 && (
          <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
            {budgetAlerts.map((alert, index) => (
              <GlassCard key={index} style={styles.alertCard}>
                <View style={styles.alertContent}>
                  <View style={styles.alertIcon}>
                    <Ionicons name="warning" size={24} color={Colors.warning} />
                  </View>
                  <View style={styles.alertText}>
                    <Text style={styles.alertTitle}>Budget Alert</Text>
                    <Text style={styles.alertDescription}>
                      {alert.category} is at {alert.percentage}% of ${alert.limit} limit
                    </Text>
                  </View>
                </View>
              </GlassCard>
            ))}
          </Animated.View>
        )}

        {/* Quick Actions */}
        <View style={styles.quickActions}>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={handleAddTransaction}
          >
            <LinearGradient
              colors={[Colors.emerald, Colors.emeraldLight]}
              style={styles.actionGradient}
            >
              <Ionicons name="add-circle" size={28} color={Colors.textPrimary} />
              <Text style={styles.actionText}>Add Transaction</Text>
            </LinearGradient>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionButton}
            onPress={handleViewFinance}
          >
            <LinearGradient
              colors={[Colors.mint, Colors.mintLight]}
              style={styles.actionGradient}
            >
              <Ionicons name="analytics" size={28} color={Colors.textPrimary} />
              <Text style={styles.actionText}>View Analytics</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>

        {/* Recent Activity */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recent Activity</Text>
            {recentTransactions.length > 0 && (
              <TouchableOpacity onPress={handleViewFinance}>
                <Text style={styles.seeAllText}>See All</Text>
              </TouchableOpacity>
            )}
          </View>
          <GlassCard>
            {recentTransactions.length > 0 ? (
              recentTransactions.map((transaction, index) => (
                <React.Fragment key={transaction.id}>
                  {index > 0 && <View style={styles.divider} />}
                  <ActivityItem
                    icon={getTransactionIcon(transaction.category)}
                    title={transaction.description || transaction.category}
                    subtitle={transaction.category}
                    amount={
                      transaction.type === 'expense'
                        ? `-$${transaction.amount.toFixed(2)}`
                        : `+$${transaction.amount.toFixed(2)}`
                    }
                    color={transaction.type === 'expense' ? Colors.danger : Colors.success}
                  />
                </React.Fragment>
              ))
            ) : (
              <View style={styles.emptyState}>
                <Ionicons name="receipt-outline" size={48} color={Colors.textMuted} />
                <Text style={styles.emptyStateText}>No transactions yet</Text>
                <Text style={styles.emptyStateSubtext}>Tap &quot;Add Transaction&quot; to get started</Text>
              </View>
            )}
          </GlassCard>
        </View>

        {/* XP Progress */}
        {userProfile && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Finverge XP</Text>
            <GlassCard>
              <View style={styles.xpHeader}>
                <View style={styles.xpLevelBadge}>
                  <Ionicons name="trophy" size={16} color={Colors.gold} />
                  <Text style={styles.xpTitle}>Level {userProfile.level}: {getLevelTitle(userProfile.level)}</Text>
                </View>
                <Text style={styles.xpValue}>{userProfile.xp.toLocaleString()}/5,000 XP</Text>
              </View>
              <View style={styles.progressBarContainer}>
                <LinearGradient
                  colors={[Colors.mint, Colors.emerald]}
                  style={[styles.progressBar, { width: `${(userProfile.xp / 5000) * 100}%` }]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                />
              </View>
              <Text style={styles.xpSubtext}>
                {(5000 - userProfile.xp).toLocaleString()} XP to Level {userProfile.level + 1}
              </Text>
            </GlassCard>
          </View>
        )}

        {/* Quick Stats */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Stats</Text>
          <View style={styles.statsRow}>
            <GlassCard style={styles.statCard}>
              <View style={styles.statIconContainer}>
                <Ionicons name="wallet" size={24} color={Colors.mint} />
              </View>
              <Text style={styles.statValue}>${(userProfile?.totalSaved || 0).toLocaleString()}</Text>
              <Text style={styles.statLabel}>Total Saved</Text>
            </GlassCard>
            <GlassCard style={styles.statCard}>
              <View style={styles.statIconContainer}>
                <Ionicons name="checkmark-done" size={24} color={Colors.success} />
              </View>
              <Text style={styles.statValue}>{userProfile?.tasksCompleted || 0}</Text>
              <Text style={styles.statLabel}>Tasks Done</Text>
            </GlassCard>
          </View>
        </View>

        <View style={{ height: 100 }} />
      </Animated.ScrollView>
    </LinearGradient>
  );
}

const getLevelTitle = (level: number): string => {
  if (level >= 10) return 'Finance Master';
  if (level >= 8) return 'Wealth Wizard';
  if (level >= 5) return 'Financial Guru';
  if (level >= 3) return 'Budget Pro';
  return 'Money Apprentice';
};

interface ActivityItemProps {
  icon: string;
  title: string;
  subtitle: string;
  amount: string;
  color: string;
}

const ActivityItem: React.FC<ActivityItemProps> = ({
  icon,
  title,
  subtitle,
  amount,
  color,
}) => {
  return (
    <View style={styles.activityItem}>
      <View style={styles.activityIcon}>
        <Ionicons name={icon as any} size={24} color={Colors.mint} />
      </View>
      <View style={styles.activityInfo}>
        <Text style={styles.activityTitle} numberOfLines={1}>{title}</Text>
        <Text style={styles.activitySubtitle}>{subtitle}</Text>
      </View>
      <Text style={[styles.activityAmount, { color }]}>{amount}</Text>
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
  greeting: {
    ...Typography.bodySmall,
    color: Colors.textSecondary,
  },
  userName: {
    ...Typography.h2,
    color: Colors.textPrimary,
    marginTop: 4,
  },
  aiButton: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.glassDark,
    borderWidth: 1,
    borderColor: Colors.glassBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  balanceCard: {
    marginBottom: Spacing.md,
  },
  balanceLabel: {
    ...Typography.bodySmall,
    color: Colors.textSecondary,
    marginBottom: 8,
  },
  balanceAmount: {
    ...Typography.h1,
    color: Colors.textPrimary,
    fontSize: 40,
    marginBottom: Spacing.md,
  },
  negativeBalance: {
    color: Colors.danger,
  },
  balanceSubInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  balanceSubItem: {
    flex: 1,
  },
  balanceSubLabel: {
    ...Typography.caption,
    color: Colors.textMuted,
    marginBottom: 4,
  },
  balanceSubValue: {
    ...Typography.body,
    color: Colors.textPrimary,
    fontWeight: '600',
  },
  balanceDivider: {
    width: 1,
    height: 30,
    backgroundColor: Colors.glassBorder,
    marginHorizontal: Spacing.md,
  },
  alertCard: {
    marginBottom: Spacing.md,
    backgroundColor: 'rgba(244, 162, 97, 0.1)',
    borderColor: Colors.warning,
  },
  alertContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  alertIcon: {
    marginRight: Spacing.md,
  },
  alertText: {
    flex: 1,
  },
  alertTitle: {
    ...Typography.body,
    color: Colors.warning,
    fontWeight: '600',
    marginBottom: 4,
  },
  alertDescription: {
    ...Typography.bodySmall,
    color: Colors.textSecondary,
  },
  quickActions: {
    flexDirection: 'row',
    gap: Spacing.md,
    marginBottom: Spacing.lg,
  },
  actionButton: {
    flex: 1,
    borderRadius: BorderRadius.md,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.glassBorder,
  },
  actionGradient: {
    padding: Spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 100,
  },
  actionText: {
    ...Typography.bodySmall,
    color: Colors.textPrimary,
    fontWeight: '600',
    marginTop: 8,
    textAlign: 'center',
  },
  section: {
    marginBottom: Spacing.lg,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  sectionTitle: {
    ...Typography.h3,
    color: Colors.textPrimary,
  },
  seeAllText: {
    ...Typography.bodySmall,
    color: Colors.mint,
    fontWeight: '600',
  },
  activityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
  },
  activityIcon: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.sm,
    backgroundColor: Colors.glassLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  activityInfo: {
    flex: 1,
  },
  activityTitle: {
    ...Typography.body,
    color: Colors.textPrimary,
    fontWeight: '600',
    marginBottom: 2,
  },
  activitySubtitle: {
    ...Typography.caption,
    color: Colors.textSecondary,
  },
  activityAmount: {
    ...Typography.body,
    fontWeight: '600',
  },
  divider: {
    height: 1,
    backgroundColor: Colors.glassBorder,
    marginVertical: Spacing.sm,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: Spacing.xl,
  },
  emptyStateText: {
    ...Typography.body,
    color: Colors.textPrimary,
    fontWeight: '600',
    marginTop: Spacing.md,
  },
  emptyStateSubtext: {
    ...Typography.caption,
    color: Colors.textMuted,
    marginTop: Spacing.xs,
  },
  xpHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  xpLevelBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  xpTitle: {
    ...Typography.body,
    color: Colors.textPrimary,
    fontWeight: '600',
  },
  xpValue: {
    ...Typography.bodySmall,
    color: Colors.mint,
    fontWeight: '700',
  },
  progressBarContainer: {
    height: 10,
    backgroundColor: Colors.charcoalLight,
    borderRadius: BorderRadius.full,
    overflow: 'hidden',
    marginBottom: Spacing.sm,
  },
  progressBar: {
    height: '100%',
    borderRadius: BorderRadius.full,
  },
  xpSubtext: {
    ...Typography.caption,
    color: Colors.textSecondary,
  },
  statsRow: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: Spacing.lg,
  },
  statIconContainer: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.glassLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.sm,
  },
  statValue: {
    ...Typography.h2,
    color: Colors.textPrimary,
    fontWeight: '700',
  },
  statLabel: {
    ...Typography.caption,
    color: Colors.textSecondary,
    marginTop: 4,
  },
});
