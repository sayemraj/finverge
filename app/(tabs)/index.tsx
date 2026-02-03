import React, { useState, useEffect } from 'react';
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
import { router } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { GlassCard } from '../../components/GlassCard';
import { Colors, Spacing, Typography, BorderRadius } from '../../constants/theme';
import { loadTransactions, loadUserProfile, initializeUserProfile } from '../../utils/storage';
import { Transaction, UserProfile } from '../../types';

export default function Dashboard() {
  const [balance, setBalance] = useState(12450.0);
  const [monthlySpend, setMonthlySpend] = useState(2200.0);
  const [topCategory, setTopCategory] = useState('Food');
  const [budgetAlert, setBudgetAlert] = useState(false);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [scaleAnim] = useState(new Animated.Value(0));

  useEffect(() => {
    loadData();
    // Entrance animation
    Animated.spring(scaleAnim, {
      toValue: 1,
      tension: 50,
      friction: 7,
      useNativeDriver: true,
    }).start();
  }, []);

  const loadData = async () => {
    const transactions = await loadTransactions();
    const profile = await initializeUserProfile();
    setUserProfile(profile);

    // Calculate balance and spending
    let totalIncome = 0;
    let totalExpense = 0;
    const categorySpending: { [key: string]: number } = {};

    transactions.forEach((t) => {
      if (t.type === 'income') {
        totalIncome += t.amount;
      } else {
        totalExpense += t.amount;
        categorySpending[t.category] = (categorySpending[t.category] || 0) + t.amount;
      }
    });

    setBalance(totalIncome - totalExpense);
    setMonthlySpend(totalExpense);

    // Find top category
    const topCat = Object.entries(categorySpending).sort((a, b) => b[1] - a[1])[0];
    if (topCat) setTopCategory(topCat[0]);

    // Check budget alert (80% of 3000 limit)
    if (totalExpense > 2400) {
      setBudgetAlert(true);
    }
  };

  const handleAddTransaction = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    router.push('/transaction-logger');
  };

  const handleViewFinance = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push('/finance');
  };

  return (
    <LinearGradient colors={[Colors.darkCharcoal, Colors.charcoal]} style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Welcome back,</Text>
            <Text style={styles.userName}>{userProfile?.name || 'User'}</Text>
          </View>
          <TouchableOpacity
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              router.push('/ai-assistant');
            }}
          >
            <View style={styles.aiButton}>
              <Ionicons name="sparkles" size={24} color={Colors.gold} />
            </View>
          </TouchableOpacity>
        </View>

        {/* Net Balance Card */}
        <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
          <GlassCard style={styles.balanceCard}>
            <Text style={styles.balanceLabel}>Net Balance</Text>
            <Text style={styles.balanceAmount}>${balance.toLocaleString('en-US', { minimumFractionDigits: 2 })}</Text>
            <View style={styles.balanceSubInfo}>
              <View style={styles.balanceSubItem}>
                <Text style={styles.balanceSubLabel}>Monthly Spend</Text>
                <Text style={styles.balanceSubValue}>${monthlySpend.toLocaleString()}</Text>
              </View>
              <View style={styles.balanceDivider} />
              <View style={styles.balanceSubItem}>
                <Text style={styles.balanceSubLabel}>Top Category</Text>
                <Text style={styles.balanceSubValue}>{topCategory}</Text>
              </View>
            </View>
          </GlassCard>
        </Animated.View>

        {/* Budget Alert */}
        {budgetAlert && (
          <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
            <GlassCard style={styles.alertCard}>
              <View style={styles.alertContent}>
                <View style={styles.alertIcon}>
                  <Ionicons name="warning" size={24} color={Colors.warning} />
                </View>
                <View style={styles.alertText}>
                  <Text style={styles.alertTitle}>Budget Alert</Text>
                  <Text style={styles.alertDescription}>
                    Dining Out is at 85% of limit
                  </Text>
                </View>
              </View>
            </GlassCard>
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
          <Text style={styles.sectionTitle}>Recent Activity</Text>
          <GlassCard>
            <ActivityItem
              icon="cafe"
              title="Starbucks"
              subtitle="Coffee"
              amount="-$12.50"
              color={Colors.danger}
            />
            <View style={styles.divider} />
            <ActivityItem
              icon="receipt"
              title="Client Invoice"
              subtitle="Income"
              amount="+$1,500.00"
              color={Colors.success}
            />
            <View style={styles.divider} />
            <ActivityItem
              icon="cart"
              title="Amazon"
              subtitle="Shopping"
              amount="-$89.99"
              color={Colors.danger}
            />
          </GlassCard>
        </View>

        {/* XP Progress */}
        {userProfile && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Finverge XP</Text>
            <GlassCard>
              <View style={styles.xpHeader}>
                <Text style={styles.xpTitle}>Level {userProfile.level}: Financial Guru</Text>
                <Text style={styles.xpValue}>{userProfile.xp}/5000 XP</Text>
              </View>
              <View style={styles.progressBarContainer}>
                <View
                  style={[
                    styles.progressBar,
                    { width: `${(userProfile.xp / 5000) * 100}%` },
                  ]}
                />
              </View>
            </GlassCard>
          </View>
        )}

        <View style={{ height: 100 }} />
      </ScrollView>
    </LinearGradient>
  );
}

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
        <Text style={styles.activityTitle}>{title}</Text>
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
  sectionTitle: {
    ...Typography.h3,
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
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
  xpHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  xpTitle: {
    ...Typography.body,
    color: Colors.textPrimary,
    fontWeight: '600',
  },
  xpValue: {
    ...Typography.bodySmall,
    color: Colors.mint,
    fontWeight: '600',
  },
  progressBarContainer: {
    height: 8,
    backgroundColor: Colors.charcoalLight,
    borderRadius: BorderRadius.full,
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    backgroundColor: Colors.mint,
    borderRadius: BorderRadius.full,
  },
});
