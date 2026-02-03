import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Dimensions,
  TouchableOpacity,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import * as Haptics from 'expo-haptics';
import Svg, { Circle, Rect, Text as SvgText } from 'react-native-svg';
import { GlassCard } from '../../components/GlassCard';
import { Colors, Spacing, Typography, BorderRadius, Shadows } from '../../constants/theme';
import { loadTransactions } from '../../utils/storage';

const { width } = Dimensions.get('window');
const CHART_WIDTH = width - Spacing.md * 4;

export default function Finance() {
  const [monthlyData] = useState([
    { month: 'Jan', income: 250, expense: 150 },
    { month: 'Feb', income: 200, expense: 120 },
    { month: 'Mar', income: 300, expense: 180 },
    { month: 'Apr', income: 280, expense: 160 },
    { month: 'May', income: 350, expense: 200 },
    { month: 'Jun', income: 320, expense: 180 },
  ]);

  const [categoryData] = useState([
    { category: 'Food', amount: 450, percentage: 23, color: Colors.emerald },
    { category: 'Transport', amount: 300, percentage: 15, color: Colors.mint },
    { category: 'Rent', amount: 800, percentage: 40, color: Colors.emeraldLight },
    { category: 'Others', amount: 400, percentage: 20, color: Colors.mintLight },
  ]);

  const handleAddTransaction = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    router.push('/transaction-logger');
  };

  return (
    <LinearGradient colors={[Colors.darkCharcoal, Colors.charcoal]} style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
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

        {/* Income vs Expense Chart */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Income vs. Expense</Text>
          <GlassCard>
            <BarChart data={monthlyData} />
          </GlassCard>
        </View>

        {/* Category Spending */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Spending by Category</Text>
          <GlassCard>
            <DonutChart data={categoryData} />
            <View style={styles.legendContainer}>
              {categoryData.map((item, index) => (
                <View key={index} style={styles.legendItem}>
                  <View style={[styles.legendColor, { backgroundColor: item.color }]} />
                  <View style={styles.legendText}>
                    <Text style={styles.legendCategory}>{item.category}</Text>
                    <Text style={styles.legendPercentage}>{item.percentage}%</Text>
                  </View>
                  <Text style={styles.legendAmount}>${item.amount}</Text>
                </View>
              ))}
            </View>
          </GlassCard>
        </View>

        {/* Recent Transactions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Recent Transactions</Text>
          <GlassCard>
            <TransactionItem
              icon="cafe"
              iconBg={Colors.emerald}
              title="Starbucks"
              subtitle="Coffee"
              amount="-$12.50"
              color={Colors.danger}
            />
            <View style={styles.divider} />
            <TransactionItem
              icon="receipt"
              iconBg={Colors.mint}
              title="Client Invoice"
              subtitle="Income"
              amount="+$1,500.00"
              color={Colors.success}
            />
            <View style={styles.divider} />
            <TransactionItem
              icon="cart"
              iconBg={Colors.warning}
              title="Amazon"
              subtitle="Shopping"
              amount="-$89.99"
              color={Colors.danger}
            />
            <View style={styles.divider} />
            <TransactionItem
              icon="car"
              iconBg={Colors.emeraldLight}
              title="Uber"
              subtitle="Transport"
              amount="-$24.00"
              color={Colors.danger}
            />
          </GlassCard>
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>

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
  const maxValue = Math.max(...data.flatMap(d => [d.income, d.expense]));
  const chartHeight = 200;
  const barWidth = (CHART_WIDTH - 100) / (data.length * 2);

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
          const x = index * barWidth * 2.5;
          const incomeHeight = (item.income / maxValue) * chartHeight;
          const expenseHeight = (item.expense / maxValue) * chartHeight;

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
  data: Array<{ category: string; percentage: number; color: string }>;
}

const DonutChart: React.FC<DonutChartProps> = ({ data }) => {
  const size = 180;
  const strokeWidth = 30;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const centerX = size / 2;
  const centerY = size / 2;

  let currentAngle = -90;

  return (
    <View style={styles.donutContainer}>
      <Svg width={size} height={size}>
        {data.map((item, index) => {
          const angle = (item.percentage / 100) * 360;
          const startAngle = (currentAngle * Math.PI) / 180;
          const endAngle = ((currentAngle + angle) * Math.PI) / 180;

          const x1 = centerX + radius * Math.cos(startAngle);
          const y1 = centerY + radius * Math.sin(startAngle);
          const x2 = centerX + radius * Math.cos(endAngle);
          const y2 = centerY + radius * Math.sin(endAngle);

          const largeArcFlag = angle > 180 ? 1 : 0;

          const pathData = [
            `M ${centerX} ${centerY}`,
            `L ${x1} ${y1}`,
            `A ${radius} ${radius} 0 ${largeArcFlag} 1 ${x2} ${y2}`,
            'Z',
          ].join(' ');

          currentAngle += angle;

          return (
            <Circle
              key={index}
              cx={centerX}
              cy={centerY}
              r={radius}
              stroke={item.color}
              strokeWidth={strokeWidth}
              fill="none"
              strokeDasharray={`${(item.percentage / 100) * circumference} ${circumference}`}
              strokeDashoffset={-((currentAngle - angle - 90) / 360) * circumference}
            />
          );
        })}
        <Circle cx={centerX} cy={centerY} r={radius - strokeWidth / 2} fill={Colors.charcoal} />
      </Svg>
      <View style={styles.donutCenter}>
        <Text style={styles.donutCenterText}>Total</Text>
        <Text style={styles.donutCenterAmount}>$1,950</Text>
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
        <Text style={styles.transactionTitle}>{title}</Text>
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
