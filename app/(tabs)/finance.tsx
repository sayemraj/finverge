import React, { useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Dimensions,
  TouchableOpacity,
  Animated,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import * as Haptics from 'expo-haptics';
import Svg, { Rect, Text as SvgText, Circle } from 'react-native-svg';
import { GlassCard } from '../../components/GlassCard';
import { Colors, Spacing, Typography, BorderRadius, Shadows } from '../../constants/theme';
import { useApp } from '../../context/AppContext';

const { width } = Dimensions.get('window');
const CHART_WIDTH = width - Spacing.md * 4;

export default function Finance() {
  const {
    getCategorySpending,
    getMonthlyData,
    getRecentTransactions,
    getMonthlyIncome,
    getMonthlySpend,
    refreshData,
  } = useApp();

  const [fadeAnim] = React.useState(new Animated.Value(0));

  useFocusEffect(
    useCallback(() => {
      refreshData();
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 400,
        useNativeDriver: true,
      }).start();
    }, [])
  );

  const monthlyData = getMonthlyData();
  const categoryData = getCategorySpending();
  const recentTransactions = getRecentTransactions(6);
  const monthlyIncome = getMonthlyIncome();
  const monthlyExpense = getMonthlySpend();

  // Calculate total for category spending
  const totalSpending = categoryData.reduce((sum, item) => sum + item.amount, 0);

  const handleAddTransaction = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    router.push('/transaction-logger');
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

  const getIconColor = (category: string): string => {
    const colorMap: Record<string, string> = {
      Food: Colors.emerald,
      Transport: Colors.mint,
      Shopping: Colors.warning,
      Entertainment: Colors.danger,
      Bills: Colors.emeraldLight,
      Health: Colors.mintLight,
      Salary: Colors.success,
      Freelance: Colors.mint,
      Investment: Colors.emerald,
      Gift: Colors.gold,
      Other: Colors.mintPale,
    };
    return colorMap[category] || Colors.mint;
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
          <Text style={styles.title}>Finance</Text>
          <TouchableOpacity onPress={handleAddTransaction}>
            <View style={styles.addButton}>
              <Ionicons name="add" size={24} color={Colors.textPrimary} />
            </View>
          </TouchableOpacity>
        </View>

        {/* Summary Cards */}
        <View style={styles.summaryRow}>
          <GlassCard style={styles.summaryCard}>
            <View style={styles.summaryIcon}>
              <Ionicons name="trending-up" size={20} color={Colors.success} />
            </View>
            <Text style={styles.summaryLabel}>Income</Text>
            <Text style={[styles.summaryValue, { color: Colors.success }]}>
              ${monthlyIncome.toLocaleString('en-US', { maximumFractionDigits: 0 })}
            </Text>
          </GlassCard>
          <GlassCard style={styles.summaryCard}>
            <View style={styles.summaryIcon}>
              <Ionicons name="trending-down" size={20} color={Colors.danger} />
            </View>
            <Text style={styles.summaryLabel}>Expense</Text>
            <Text style={[styles.summaryValue, { color: Colors.danger }]}>
              ${monthlyExpense.toLocaleString('en-US', { maximumFractionDigits: 0 })}
            </Text>
          </GlassCard>
        </View>

        {/* Income vs Expense Chart */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Income vs. Expense</Text>
          <GlassCard>
            {monthlyData.some(d => d.income > 0 || d.expense > 0) ? (
              <BarChart data={monthlyData} />
            ) : (
              <View style={styles.emptyChart}>
                <Ionicons name="bar-chart-outline" size={48} color={Colors.textMuted} />
                <Text style={styles.emptyChartText}>Add transactions to see chart</Text>
              </View>
            )}
          </GlassCard>
        </View>

        {/* Category Spending */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Spending by Category</Text>
          <GlassCard>
            {categoryData.length > 0 ? (
              <>
                <DonutChart data={categoryData} total={totalSpending} />
                <View style={styles.legendContainer}>
                  {categoryData.map((item, index) => (
                    <View key={index} style={styles.legendItem}>
                      <View style={[styles.legendColor, { backgroundColor: item.color }]} />
                      <View style={styles.legendText}>
                        <Text style={styles.legendCategory}>{item.category}</Text>
                        <Text style={styles.legendPercentage}>{item.percentage}%</Text>
                      </View>
                      <Text style={styles.legendAmount}>${item.amount.toLocaleString()}</Text>
                    </View>
                  ))}
                </View>
              </>
            ) : (
              <View style={styles.emptyChart}>
                <Ionicons name="pie-chart-outline" size={48} color={Colors.textMuted} />
                <Text style={styles.emptyChartText}>No spending data yet</Text>
              </View>
            )}
          </GlassCard>
        </View>

        {/* Recent Transactions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Recent Transactions</Text>
          <GlassCard>
            {recentTransactions.length > 0 ? (
              recentTransactions.map((transaction, index) => (
                <React.Fragment key={transaction.id}>
                  {index > 0 && <View style={styles.divider} />}
                  <TransactionItem
                    icon={getTransactionIcon(transaction.category)}
                    iconBg={getIconColor(transaction.category)}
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
                <Text style={styles.emptyStateTitle}>No transactions yet</Text>
                <Text style={styles.emptyStateText}>Tap the + button to add your first transaction</Text>
              </View>
            )}
          </GlassCard>
        </View>

        <View style={{ height: 100 }} />
      </Animated.ScrollView>

      {/* Floating Action Button */}
      <TouchableOpacity
        style={styles.fab}
        onPress={handleAddTransaction}
        activeOpacity={0.8}
      >
        <LinearGradient
          colors={[Colors.mint, Colors.emerald]}
          style={styles.fabGradient}
        >
          <Ionicons name="add" size={32} color={Colors.textPrimary} />
        </LinearGradient>
      </TouchableOpacity>
    </LinearGradient>
  );
}

interface BarChartProps {
  data: Array<{ month: string; income: number; expense: number }>;
}

const BarChart: React.FC<BarChartProps> = ({ data }) => {
  const maxValue = Math.max(...data.flatMap(d => [d.income, d.expense]), 1);
  const chartHeight = 200;
  const barWidth = (CHART_WIDTH - 100) / (data.length * 2.5);

  return (
    <View style={styles.chartContainer}>
      <View style={styles.chartLegend}>
        <View style={styles.chartLegendItem}>
          <View style={[styles.chartLegendColor, { backgroundColor: Colors.mint }]} />
          <Text style={styles.chartLegendText}>Income</Text>
        </View>
        <View style={styles.chartLegendItem}>
          <View style={[styles.chartLegendColor, { backgroundColor: Colors.danger }]} />
          <Text style={styles.chartLegendText}>Expense</Text>
        </View>
      </View>
      <Svg width={CHART_WIDTH - 32} height={chartHeight + 30}>
        {data.map((item, index) => {
          const x = index * barWidth * 2.5 + 10;
          const incomeHeight = Math.max((item.income / maxValue) * chartHeight, 4);
          const expenseHeight = Math.max((item.expense / maxValue) * chartHeight, 4);

          return (
            <React.Fragment key={index}>
              <Rect
                x={x}
                y={chartHeight - incomeHeight}
                width={barWidth}
                height={incomeHeight}
                fill={Colors.mint}
                rx={4}
              />
              <Rect
                x={x + barWidth + 4}
                y={chartHeight - expenseHeight}
                width={barWidth}
                height={expenseHeight}
                fill={Colors.danger}
                rx={4}
              />
              <SvgText
                x={x + barWidth}
                y={chartHeight + 20}
                fill={Colors.textSecondary}
                fontSize="12"
                textAnchor="middle"
              >
                {item.month}
              </SvgText>
            </React.Fragment>
          );
        })}
      </Svg>
    </View>
  );
};

interface DonutChartProps {
  data: Array<{ category: string; percentage: number; color: string; amount: number }>;
  total: number;
}

const DonutChart: React.FC<DonutChartProps> = ({ data, total }) => {
  const size = 180;
  const strokeWidth = 30;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const centerX = size / 2;
  const centerY = size / 2;

  let cumulativeOffset = 0;

  return (
    <View style={styles.donutContainer}>
      <Svg width={size} height={size}>
        {data.map((item, index) => {
          const strokeDasharray = (item.percentage / 100) * circumference;
          const strokeDashoffset = -cumulativeOffset;
          cumulativeOffset += strokeDasharray;

          return (
            <Circle
              key={index}
              cx={centerX}
              cy={centerY}
              r={radius}
              stroke={item.color}
              strokeWidth={strokeWidth}
              fill="none"
              strokeDasharray={`${strokeDasharray} ${circumference}`}
              strokeDashoffset={strokeDashoffset}
              rotation={-90}
              origin={`${centerX}, ${centerY}`}
            />
          );
        })}
        <Circle cx={centerX} cy={centerY} r={radius - strokeWidth / 2} fill={Colors.charcoal} />
      </Svg>
      <View style={styles.donutCenter}>
        <Text style={styles.donutCenterText}>Total</Text>
        <Text style={styles.donutCenterAmount}>${total.toLocaleString()}</Text>
      </View>
    </View>
  );
};

interface TransactionItemProps {
  icon: string;
  iconBg: string;
  title: string;
  subtitle: string;
  amount: string;
  color: string;
}

const TransactionItem: React.FC<TransactionItemProps> = ({
  icon,
  iconBg,
  title,
  subtitle,
  amount,
  color,
}) => {
  return (
    <View style={styles.transactionItem}>
      <View style={[styles.transactionIcon, { backgroundColor: iconBg }]}>
        <Ionicons name={icon as any} size={24} color={Colors.textPrimary} />
      </View>
      <View style={styles.transactionInfo}>
        <Text style={styles.transactionTitle} numberOfLines={1}>{title}</Text>
        <Text style={styles.transactionSubtitle}>{subtitle}</Text>
      </View>
      <Text style={[styles.transactionAmount, { color }]}>{amount}</Text>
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
    ...Typography.h1,
    color: Colors.textPrimary,
  },
  addButton: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.emerald,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.glassBorder,
  },
  summaryRow: {
    flexDirection: 'row',
    gap: Spacing.md,
    marginBottom: Spacing.lg,
  },
  summaryCard: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: Spacing.md,
  },
  summaryIcon: {
    width: 36,
    height: 36,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.glassDark,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.sm,
  },
  summaryLabel: {
    ...Typography.caption,
    color: Colors.textMuted,
    marginBottom: 4,
  },
  summaryValue: {
    ...Typography.h3,
    fontWeight: '700',
  },
  section: {
    marginBottom: Spacing.lg,
  },
  sectionTitle: {
    ...Typography.h3,
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
  },
  chartContainer: {
    paddingVertical: Spacing.md,
  },
  chartLegend: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: Spacing.lg,
    marginBottom: Spacing.md,
  },
  chartLegendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  chartLegendColor: {
    width: 12,
    height: 12,
    borderRadius: 2,
  },
  chartLegendText: {
    ...Typography.caption,
    color: Colors.textSecondary,
  },
  emptyChart: {
    alignItems: 'center',
    paddingVertical: Spacing.xl,
  },
  emptyChartText: {
    ...Typography.body,
    color: Colors.textMuted,
    marginTop: Spacing.md,
  },
  donutContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.md,
    position: 'relative',
  },
  donutCenter: {
    position: 'absolute',
    alignItems: 'center',
  },
  donutCenterText: {
    ...Typography.caption,
    color: Colors.textSecondary,
    marginBottom: 4,
  },
  donutCenterAmount: {
    ...Typography.h3,
    color: Colors.textPrimary,
    fontWeight: '700',
  },
  legendContainer: {
    marginTop: Spacing.lg,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
  },
  legendColor: {
    width: 16,
    height: 16,
    borderRadius: 4,
    marginRight: Spacing.md,
  },
  legendText: {
    flex: 1,
  },
  legendCategory: {
    ...Typography.body,
    color: Colors.textPrimary,
    fontWeight: '600',
  },
  legendPercentage: {
    ...Typography.caption,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  legendAmount: {
    ...Typography.body,
    color: Colors.textPrimary,
    fontWeight: '600',
  },
  transactionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
  },
  transactionIcon: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  transactionInfo: {
    flex: 1,
  },
  transactionTitle: {
    ...Typography.body,
    color: Colors.textPrimary,
    fontWeight: '600',
    marginBottom: 4,
  },
  transactionSubtitle: {
    ...Typography.caption,
    color: Colors.textSecondary,
  },
  transactionAmount: {
    ...Typography.body,
    fontWeight: '700',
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
  emptyStateTitle: {
    ...Typography.body,
    color: Colors.textPrimary,
    fontWeight: '600',
    marginTop: Spacing.md,
  },
  emptyStateText: {
    ...Typography.caption,
    color: Colors.textMuted,
    marginTop: Spacing.xs,
    textAlign: 'center',
  },
  fab: {
    position: 'absolute',
    bottom: 100,
    right: Spacing.lg,
    borderRadius: BorderRadius.full,
    overflow: 'hidden',
    ...Shadows.card,
  },
  fabGradient: {
    width: 64,
    height: 64,
    borderRadius: BorderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
