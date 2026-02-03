import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  ScrollView,
  TouchableOpacity,
  Alert,
  Dimensions,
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

const { width } = Dimensions.get('window');

const CATEGORIES = {
  expense: [
    { name: 'Food', icon: 'restaurant' },
    { name: 'Transport', icon: 'car' },
    { name: 'Shopping', icon: 'cart' },
    { name: 'Entertainment', icon: 'game-controller' },
    { name: 'Bills', icon: 'receipt' },
    { name: 'Health', icon: 'medical' },
    { name: 'Other', icon: 'ellipsis-horizontal' },
  ],
  income: [
    { name: 'Salary', icon: 'cash' },
    { name: 'Freelance', icon: 'briefcase' },
    { name: 'Investment', icon: 'trending-up' },
    { name: 'Gift', icon: 'gift' },
    { name: 'Other', icon: 'ellipsis-horizontal' },
  ],
};

export default function TransactionLogger() {
  const { addTransaction } = useApp();
  const [type, setType] = useState<'income' | 'expense'>('expense');
  const [amount, setAmount] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Food');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);

  const handleTypeChange = (newType: 'income' | 'expense') => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setType(newType);
    setSelectedCategory(newType === 'expense' ? 'Food' : 'Salary');
  };

  const handleCategorySelect = (category: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setSelectedCategory(category);
  };

  const handleSave = async () => {
    if (!amount || parseFloat(amount) <= 0) {
      Alert.alert('Invalid Amount', 'Please enter a valid amount');
      return;
    }

    setLoading(true);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    try {
      await addTransaction({
        type,
        amount: parseFloat(amount),
        category: selectedCategory,
        description,
        icon: CATEGORIES[type].find(c => c.name === selectedCategory)?.icon || 'ellipsis-horizontal',
      });

      Alert.alert('Success', 'Transaction logged successfully!', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    } catch (error) {
      Alert.alert('Error', 'Failed to save transaction');
    } finally {
      setLoading(false);
    }
  };

  const categories = CATEGORIES[type];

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
            <Text style={styles.title}>Add Transaction</Text>
            <View style={{ width: 28 }} />
          </View>

          {/* Type Toggle */}
          <GlassCard style={styles.typeToggle}>
            <View style={styles.toggleContainer}>
              <TouchableOpacity
                style={[styles.toggleButton, type === 'income' && styles.toggleButtonActive]}
                onPress={() => handleTypeChange('income')}
              >
                <Ionicons
                  name="arrow-down-circle"
                  size={20}
                  color={type === 'income' ? Colors.textPrimary : Colors.success}
                  style={{ marginRight: 6 }}
                />
                <Text
                  style={[
                    styles.toggleText,
                    type === 'income' && styles.toggleTextActive,
                  ]}
                >
                  Income
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.toggleButton, type === 'expense' && styles.toggleButtonExpense]}
                onPress={() => handleTypeChange('expense')}
              >
                <Ionicons
                  name="arrow-up-circle"
                  size={20}
                  color={type === 'expense' ? Colors.textPrimary : Colors.danger}
                  style={{ marginRight: 6 }}
                />
                <Text
                  style={[
                    styles.toggleText,
                    type === 'expense' && styles.toggleTextActive,
                  ]}
                >
                  Expense
                </Text>
              </TouchableOpacity>
            </View>
          </GlassCard>

          {/* Amount Input */}
          <GlassCard style={styles.section}>
            <Text style={styles.label}>Amount</Text>
            <View style={styles.amountInput}>
              <Text style={[styles.currencySymbol, { color: type === 'income' ? Colors.success : Colors.danger }]}>
                {type === 'income' ? '+$' : '-$'}
              </Text>
              <TextInput
                style={styles.amountText}
                value={amount}
                onChangeText={setAmount}
                keyboardType="decimal-pad"
                placeholder="0.00"
                placeholderTextColor={Colors.textMuted}
              />
            </View>
          </GlassCard>

          {/* Category Selection */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Category</Text>
            <View style={styles.categoryGrid}>
              {categories.map((category) => (
                <TouchableOpacity
                  key={category.name}
                  style={[
                    styles.categoryItem,
                    selectedCategory === category.name && styles.categoryItemActive,
                  ]}
                  onPress={() => handleCategorySelect(category.name)}
                >
                  <View
                    style={[
                      styles.categoryIconContainer,
                      selectedCategory === category.name && styles.categoryIconContainerActive,
                    ]}
                  >
                    <Ionicons
                      name={category.icon as any}
                      size={28}
                      color={selectedCategory === category.name ? Colors.textPrimary : Colors.mint}
                    />
                  </View>
                  <Text
                    style={[
                      styles.categoryName,
                      selectedCategory === category.name && styles.categoryNameActive,
                    ]}
                  >
                    {category.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Description */}
          <GlassCard style={styles.section}>
            <Text style={styles.label}>Description (Optional)</Text>
            <TextInput
              style={styles.descriptionInput}
              value={description}
              onChangeText={setDescription}
              placeholder="Add a note..."
              placeholderTextColor={Colors.textMuted}
              multiline
              numberOfLines={3}
              textAlignVertical="top"
            />
          </GlassCard>

          {/* Save Button */}
          <GlassButton
            title="Log Transaction"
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
  typeToggle: {
    marginBottom: Spacing.lg,
  },
  toggleContainer: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  toggleButton: {
    flex: 1,
    flexDirection: 'row',
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'transparent',
  },
  toggleButtonActive: {
    backgroundColor: Colors.emerald,
  },
  toggleButtonExpense: {
    backgroundColor: Colors.danger,
  },
  toggleText: {
    ...Typography.body,
    color: Colors.textSecondary,
    fontWeight: '600',
  },
  toggleTextActive: {
    color: Colors.textPrimary,
  },
  section: {
    marginBottom: Spacing.lg,
  },
  label: {
    ...Typography.bodySmall,
    color: Colors.textSecondary,
    marginBottom: Spacing.sm,
    fontWeight: '600',
  },
  amountInput: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  currencySymbol: {
    ...Typography.h1,
    fontSize: 48,
    marginRight: Spacing.sm,
  },
  amountText: {
    ...Typography.h1,
    color: Colors.textPrimary,
    fontSize: 48,
    flex: 1,
  },
  sectionTitle: {
    ...Typography.h3,
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.md,
  },
  categoryItem: {
    width: (width - Spacing.md * 3) / 3.5,
    alignItems: 'center',
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.glassDark,
    borderWidth: 1,
    borderColor: Colors.glassBorder,
  },
  categoryItemActive: {
    backgroundColor: Colors.emerald,
    borderColor: Colors.mint,
  },
  categoryIconContainer: {
    width: 56,
    height: 56,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.glassLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.sm,
  },
  categoryIconContainerActive: {
    backgroundColor: Colors.mintLight,
  },
  categoryName: {
    ...Typography.caption,
    color: Colors.textSecondary,
    fontWeight: '600',
    textAlign: 'center',
  },
  categoryNameActive: {
    color: Colors.textPrimary,
  },
  descriptionInput: {
    ...Typography.body,
    color: Colors.textPrimary,
    backgroundColor: Colors.charcoalLight,
    borderRadius: BorderRadius.sm,
    padding: Spacing.md,
    minHeight: 80,
  },
  saveButton: {
    marginTop: Spacing.md,
  },
});
