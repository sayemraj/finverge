import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { GlassCard } from '../components/GlassCard';
import { GlassButton } from '../components/GlassButton';
import { Colors, Spacing, Typography, BorderRadius } from '../constants/theme';

const { width } = Dimensions.get('window');

const UPCOMING_FEATURES = [
  {
    id: '1',
    icon: 'mail',
    title: 'Smart Email Drafting',
    description: 'AI-powered professional email composition for client communication',
    color: Colors.mint,
  },
  {
    id: '2',
    icon: 'document-text',
    title: 'Task Summarization',
    description: 'Automatic summary generation for your tasks and projects',
    color: Colors.emerald,
  },
  {
    id: '3',
    icon: 'analytics',
    title: 'Financial Insights',
    description: 'Intelligent analysis of your spending patterns and savings tips',
    color: Colors.gold,
  },
  {
    id: '4',
    icon: 'people',
    title: 'Client Recommendations',
    description: 'AI suggestions for optimal client follow-up timing and messaging',
    color: Colors.info,
  },
  {
    id: '5',
    icon: 'bulb',
    title: 'Smart Categorization',
    description: 'Automatic transaction categorization using machine learning',
    color: Colors.warning,
  },
  {
    id: '6',
    icon: 'trending-up',
    title: 'Predictive Analytics',
    description: 'Future expense predictions based on historical data',
    color: Colors.success,
  },
];

export default function AIAssistant() {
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
          <View style={styles.headerTitle}>
            <Ionicons name="sparkles" size={24} color={Colors.gold} />
            <Text style={styles.title}>AI Assistant</Text>
          </View>
          <View style={{ width: 28 }} />
        </View>

        {/* Coming Soon Hero */}
        <GlassCard style={styles.heroCard}>
          <LinearGradient
            colors={[Colors.gold + '20', Colors.emerald + '10']}
            style={styles.heroGradient}
          >
            <View style={styles.heroIconContainer}>
              <LinearGradient
                colors={[Colors.gold, Colors.warning]}
                style={styles.heroIcon}
              >
                <Ionicons name="sparkles" size={48} color={Colors.textPrimary} />
              </LinearGradient>
            </View>
            <Text style={styles.heroTitle}>AI Features Coming Soon</Text>
            <Text style={styles.heroSubtitle}>
              We&apos;re building powerful AI capabilities to supercharge your productivity
            </Text>
            <View style={styles.comingSoonBadgeLarge}>
              <Ionicons name="time" size={16} color={Colors.gold} />
              <Text style={styles.comingSoonBadgeText}>In Development</Text>
            </View>
          </LinearGradient>
        </GlassCard>

        {/* Progress Indicator */}
        <GlassCard style={styles.progressCard}>
          <View style={styles.progressHeader}>
            <Text style={styles.progressTitle}>Development Progress</Text>
            <Text style={styles.progressPercent}>65%</Text>
          </View>
          <View style={styles.progressBarContainer}>
            <LinearGradient
              colors={[Colors.mint, Colors.emerald]}
              style={[styles.progressBar, { width: '65%' }]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            />
          </View>
          <Text style={styles.progressSubtext}>
            Our team is working hard to bring you the best AI experience
          </Text>
        </GlassCard>

        {/* Upcoming Features */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Upcoming Features</Text>
          <View style={styles.featuresGrid}>
            {UPCOMING_FEATURES.map((feature) => (
              <TouchableOpacity
                key={feature.id}
                activeOpacity={0.8}
                onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)}
              >
                <GlassCard style={styles.featureCard}>
                  <View style={[styles.featureIconContainer, { backgroundColor: feature.color + '20' }]}>
                    <Ionicons name={feature.icon as any} size={28} color={feature.color} />
                  </View>
                  <Text style={styles.featureTitle}>{feature.title}</Text>
                  <Text style={styles.featureDescription} numberOfLines={2}>
                    {feature.description}
                  </Text>
                  <View style={styles.featureBadge}>
                    <Text style={styles.featureBadgeText}>SOON</Text>
                  </View>
                </GlassCard>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Notification CTA */}
        <GlassCard style={styles.ctaCard}>
          <View style={styles.ctaContent}>
            <View style={styles.ctaIconContainer}>
              <Ionicons name="notifications" size={28} color={Colors.mint} />
            </View>
            <View style={styles.ctaText}>
              <Text style={styles.ctaTitle}>Get Notified</Text>
              <Text style={styles.ctaSubtitle}>
                Be the first to know when AI features launch
              </Text>
            </View>
          </View>
          <GlassButton
            title="Enable Notifications"
            onPress={() => {
              Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            }}
            variant="secondary"
            style={styles.ctaButton}
          />
        </GlassCard>

        {/* Info Footer */}
        <View style={styles.footer}>
          <View style={styles.footerItem}>
            <Ionicons name="shield-checkmark" size={20} color={Colors.mint} />
            <Text style={styles.footerText}>Privacy-focused AI</Text>
          </View>
          <View style={styles.footerItem}>
            <Ionicons name="flash" size={20} color={Colors.gold} />
            <Text style={styles.footerText}>Lightning fast</Text>
          </View>
          <View style={styles.footerItem}>
            <Ionicons name="lock-closed" size={20} color={Colors.emerald} />
            <Text style={styles.footerText}>Secure & encrypted</Text>
          </View>
        </View>

        <View style={{ height: 50 }} />
      </ScrollView>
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
  headerTitle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    ...Typography.h2,
    color: Colors.textPrimary,
  },
  heroCard: {
    marginBottom: Spacing.lg,
    padding: 0,
    overflow: 'hidden',
  },
  heroGradient: {
    padding: Spacing.xl,
    alignItems: 'center',
  },
  heroIconContainer: {
    marginBottom: Spacing.lg,
  },
  heroIcon: {
    width: 100,
    height: 100,
    borderRadius: 50,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroTitle: {
    ...Typography.h1,
    color: Colors.textPrimary,
    textAlign: 'center',
    marginBottom: Spacing.sm,
  },
  heroSubtitle: {
    ...Typography.body,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: Spacing.lg,
    paddingHorizontal: Spacing.md,
  },
  comingSoonBadgeLarge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: Colors.gold + '20',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
    borderColor: Colors.gold + '40',
  },
  comingSoonBadgeText: {
    ...Typography.body,
    color: Colors.gold,
    fontWeight: '700',
  },
  progressCard: {
    marginBottom: Spacing.lg,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  progressTitle: {
    ...Typography.body,
    color: Colors.textPrimary,
    fontWeight: '600',
  },
  progressPercent: {
    ...Typography.body,
    color: Colors.mint,
    fontWeight: '700',
  },
  progressBarContainer: {
    height: 8,
    backgroundColor: Colors.charcoalLight,
    borderRadius: BorderRadius.full,
    overflow: 'hidden',
    marginBottom: Spacing.sm,
  },
  progressBar: {
    height: '100%',
    borderRadius: BorderRadius.full,
  },
  progressSubtext: {
    ...Typography.caption,
    color: Colors.textMuted,
  },
  section: {
    marginBottom: Spacing.lg,
  },
  sectionTitle: {
    ...Typography.h3,
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
  },
  featuresGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.md,
  },
  featureCard: {
    width: (width - Spacing.md * 3) / 2,
    padding: Spacing.md,
    alignItems: 'center',
  },
  featureIconContainer: {
    width: 56,
    height: 56,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.sm,
  },
  featureTitle: {
    ...Typography.bodySmall,
    color: Colors.textPrimary,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 4,
  },
  featureDescription: {
    ...Typography.caption,
    color: Colors.textMuted,
    textAlign: 'center',
    lineHeight: 16,
    marginBottom: Spacing.sm,
  },
  featureBadge: {
    backgroundColor: Colors.gold + '20',
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.sm,
  },
  featureBadgeText: {
    ...Typography.caption,
    color: Colors.gold,
    fontWeight: '700',
    fontSize: 10,
  },
  ctaCard: {
    marginBottom: Spacing.lg,
  },
  ctaContent: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  ctaIconContainer: {
    width: 56,
    height: 56,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.mint + '20',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  ctaText: {
    flex: 1,
  },
  ctaTitle: {
    ...Typography.body,
    color: Colors.textPrimary,
    fontWeight: '600',
    marginBottom: 2,
  },
  ctaSubtitle: {
    ...Typography.caption,
    color: Colors.textMuted,
  },
  ctaButton: {
    marginTop: Spacing.sm,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: Spacing.lg,
    borderTopWidth: 1,
    borderTopColor: Colors.glassBorder,
    marginTop: Spacing.md,
  },
  footerItem: {
    alignItems: 'center',
    gap: 6,
  },
  footerText: {
    ...Typography.caption,
    color: Colors.textSecondary,
    fontWeight: '500',
  },
});
