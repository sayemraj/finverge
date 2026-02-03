import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Animated,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { GlassCard } from '../../components/GlassCard';
import { Colors, Spacing, Typography, BorderRadius } from '../../constants/theme';
import { useApp } from '../../context/AppContext';

const { width } = Dimensions.get('window');
const BADGE_SIZE = (width - Spacing.md * 4) / 3;

// Level titles based on level
const getLevelTitle = (level: number): string => {
  if (level >= 10) return 'Finance Master';
  if (level >= 8) return 'Wealth Wizard';
  if (level >= 5) return 'Financial Guru';
  if (level >= 3) return 'Budget Pro';
  return 'Money Apprentice';
};

export default function Profile() {
  const { userProfile, getNetBalance, tasks, isLoading } = useApp();
  const [fadeAnim] = useState(new Animated.Value(0));
  const [scaleAnim] = useState(new Animated.Value(0.9));

  useFocusEffect(
    useCallback(() => {
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 400,
          useNativeDriver: true,
        }),
        Animated.spring(scaleAnim, {
          toValue: 1,
          tension: 50,
          friction: 7,
          useNativeDriver: true,
        }),
      ]).start();
    }, [])
  );

  if (!userProfile || isLoading) {
    return (
      <LinearGradient colors={[Colors.darkCharcoal, Colors.charcoal]} style={styles.container}>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Loading profile...</Text>
        </View>
      </LinearGradient>
    );
  }

  // Calculate real stats
  const totalSaved = Math.max(0, getNetBalance());
  const tasksCompleted = tasks.filter(t => t.completed).length;
  const xpPercentage = (userProfile.xp / 5000) * 100;
  const xpToNextLevel = 5000 - userProfile.xp;

  return (
    <LinearGradient colors={[Colors.darkCharcoal, Colors.charcoal]} style={styles.container}>
      <Animated.ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        style={{ opacity: fadeAnim }}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Profile</Text>
          <TouchableOpacity
            onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)}
          >
            <View style={styles.settingsButton}>
              <Ionicons name="ellipsis-horizontal" size={24} color={Colors.textPrimary} />
            </View>
          </TouchableOpacity>
        </View>

        {/* Premium Profile Card */}
        <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
          <GlassCard style={styles.profileCard}>
            <LinearGradient
              colors={[Colors.glassLight, 'transparent']}
              style={styles.profileCardGradient}
            >
              {/* Avatar Section */}
              <View style={styles.avatarSection}>
                <View style={styles.avatarWrapper}>
                  <LinearGradient
                    colors={[Colors.mint, Colors.emerald]}
                    style={styles.avatarRing}
                  >
                    <View style={styles.avatarInner}>
                      <LinearGradient
                        colors={[Colors.emerald, Colors.deepForest]}
                        style={styles.avatar}
                      >
                        <Text style={styles.avatarText}>
                          {userProfile.name.split(' ').map(n => n[0]).join('')}
                        </Text>
                      </LinearGradient>
                    </View>
                  </LinearGradient>
                  {/* Online Status Indicator */}
                  <View style={styles.onlineIndicator}>
                    <View style={styles.onlineDot} />
                  </View>
                </View>
                <Text style={styles.profileName}>{userProfile.name}</Text>
              </View>

              {/* Level Badge */}
              <View style={styles.levelSection}>
                <LinearGradient
                  colors={[Colors.gold + '30', Colors.gold + '10']}
                  style={styles.levelBadge}
                >
                  <Ionicons name="trophy" size={16} color={Colors.gold} />
                  <Text style={styles.levelText}>
                    Level {userProfile.level}: {getLevelTitle(userProfile.level)}
                  </Text>
                </LinearGradient>
              </View>
            </LinearGradient>
          </GlassCard>
        </Animated.View>

        {/* XP Progress Card */}
        <GlassCard style={styles.xpCard}>
          <View style={styles.xpHeader}>
            <View style={styles.xpTitleRow}>
              <View style={styles.xpIconContainer}>
                <Ionicons name="flash" size={18} color={Colors.mint} />
              </View>
              <Text style={styles.xpTitle}>Experience Points</Text>
            </View>
            <Text style={styles.xpValue}>{userProfile.xp.toLocaleString()}/{(5000).toLocaleString()}</Text>
          </View>
          <View style={styles.progressBarContainer}>
            <LinearGradient
              colors={[Colors.mint, Colors.emerald]}
              style={[styles.progressBar, { width: `${Math.min(xpPercentage, 100)}%` }]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            />
            <View style={styles.progressGlow} />
          </View>
          <View style={styles.xpFooter}>
            <Text style={styles.xpSubtext}>
              {xpToNextLevel.toLocaleString()} XP to Level {userProfile.level + 1}
            </Text>
            <Text style={styles.xpPercentage}>{Math.round(xpPercentage)}%</Text>
          </View>
        </GlassCard>

        {/* Stats Grid - Using Real Data */}
        <View style={styles.statsGrid}>
          <GlassCard style={styles.statCard}>
            <View style={styles.statIconContainer}>
              <LinearGradient
                colors={[Colors.mint + '30', Colors.mint + '10']}
                style={styles.statIcon}
              >
                <Ionicons name="wallet" size={24} color={Colors.mint} />
              </LinearGradient>
            </View>
            <Text style={styles.statValue}>
              ${totalSaved.toLocaleString()}
            </Text>
            <Text style={styles.statLabel}>Total Saved</Text>
            {totalSaved > 0 && (
              <View style={styles.statTrend}>
                <Ionicons name="trending-up" size={12} color={Colors.success} />
                <Text style={styles.statTrendText}>Positive</Text>
              </View>
            )}
          </GlassCard>

          <GlassCard style={styles.statCard}>
            <View style={styles.statIconContainer}>
              <LinearGradient
                colors={[Colors.success + '30', Colors.success + '10']}
                style={styles.statIcon}
              >
                <Ionicons name="checkmark-done" size={24} color={Colors.success} />
              </LinearGradient>
            </View>
            <Text style={styles.statValue}>{tasksCompleted}</Text>
            <Text style={styles.statLabel}>Tasks Completed</Text>
            {tasksCompleted > 0 && (
              <View style={styles.statTrend}>
                <Ionicons name="trending-up" size={12} color={Colors.success} />
                <Text style={styles.statTrendText}>+{tasksCompleted}</Text>
              </View>
            )}
          </GlassCard>
        </View>

        {/* Achievements/Badges Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Achievements</Text>
            <TouchableOpacity
              onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)}
            >
              <Text style={styles.seeAllText}>See All</Text>
            </TouchableOpacity>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.achievementsScroll}
          >
            {userProfile.achievements.map(achievement => (
              <TouchableOpacity
                key={achievement.id}
                onPress={() => {
                  if (achievement.unlocked) {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  }
                }}
                activeOpacity={achievement.unlocked ? 0.7 : 1}
              >
                <GlassCard
                  style={{
                    ...styles.achievementCard,
                    ...(!achievement.unlocked ? styles.achievementCardLocked : {}),
                  }}
                >
                  <View style={styles.achievementContent}>
                    <View
                      style={[
                        styles.achievementIconBg,
                        { backgroundColor: achievement.color + '20' },
                        !achievement.unlocked && styles.achievementIconLocked,
                      ]}
                    >
                      <Text style={styles.achievementEmoji}>{achievement.icon}</Text>
                    </View>
                    <Text
                      style={[
                        styles.achievementTitle,
                        !achievement.unlocked && styles.achievementTitleLocked,
                      ]}
                      numberOfLines={2}
                    >
                      {achievement.title}
                    </Text>
                    {achievement.unlocked ? (
                      <View style={styles.unlockedBadge}>
                        <Ionicons name="checkmark-circle" size={12} color={Colors.success} />
                      </View>
                    ) : (
                      <View style={styles.lockedBadge}>
                        <Ionicons name="lock-closed" size={12} color={Colors.textMuted} />
                      </View>
                    )}
                  </View>
                </GlassCard>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Account Settings */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Account Settings</Text>
          <GlassCard style={styles.settingsCard}>
            <SettingsItem
              icon="person-outline"
              iconColor={Colors.mint}
              title="Account Settings"
              subtitle="Personal info, password"
            />
            <View style={styles.settingsDivider} />
            <SettingsItem
              icon="notifications-outline"
              iconColor={Colors.warning}
              title="Notifications"
              subtitle="Push, email, alerts"
            />
            <View style={styles.settingsDivider} />
            <SettingsItem
              icon="help-circle-outline"
              iconColor={Colors.info}
              title="Help & Support"
              subtitle="FAQ, contact us"
            />
          </GlassCard>
        </View>

        {/* App Info Footer */}
        <View style={styles.footer}>
          <View style={styles.footerLogo}>
            <LinearGradient
              colors={[Colors.emerald, Colors.mint]}
              style={styles.footerLogoGradient}
            >
              <Ionicons name="wallet" size={20} color={Colors.textPrimary} />
            </LinearGradient>
            <Text style={styles.footerAppName}>Finverge</Text>
          </View>
          <Text style={styles.footerVersion}>Version 1.0.0</Text>
          <Text style={styles.footerTagline}>Professional Finance & CRM</Text>
        </View>

        <View style={{ height: 100 }} />
      </Animated.ScrollView>
    </LinearGradient>
  );
}

interface SettingsItemProps {
  icon: string;
  iconColor: string;
  title: string;
  subtitle: string;
}

const SettingsItem: React.FC<SettingsItemProps> = ({ icon, iconColor, title, subtitle }) => {
  return (
    <TouchableOpacity
      style={styles.settingsItem}
      onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)}
      activeOpacity={0.7}
    >
      <View style={[styles.settingsIconContainer, { backgroundColor: iconColor + '15' }]}>
        <Ionicons name={icon as any} size={22} color={iconColor} />
      </View>
      <View style={styles.settingsContent}>
        <Text style={styles.settingsTitle}>{title}</Text>
        <Text style={styles.settingsSubtitle}>{subtitle}</Text>
      </View>
      <View style={styles.settingsArrow}>
        <Ionicons name="chevron-forward" size={20} color={Colors.textMuted} />
      </View>
    </TouchableOpacity>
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    ...Typography.body,
    color: Colors.textSecondary,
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
  settingsButton: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.glassDark,
    borderWidth: 1,
    borderColor: Colors.glassBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileCard: {
    marginBottom: Spacing.md,
    padding: 0,
    overflow: 'hidden',
  },
  profileCardGradient: {
    padding: Spacing.lg,
    paddingTop: Spacing.xl,
  },
  avatarSection: {
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  avatarWrapper: {
    position: 'relative',
    marginBottom: Spacing.md,
  },
  avatarRing: {
    width: 110,
    height: 110,
    borderRadius: 55,
    padding: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInner: {
    width: 102,
    height: 102,
    borderRadius: 51,
    backgroundColor: Colors.charcoal,
    padding: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatar: {
    width: 96,
    height: 96,
    borderRadius: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    ...Typography.h1,
    color: Colors.textPrimary,
    fontSize: 36,
  },
  onlineIndicator: {
    position: 'absolute',
    bottom: 8,
    right: 8,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: Colors.charcoal,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: Colors.charcoal,
  },
  onlineDot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: Colors.success,
  },
  profileName: {
    ...Typography.h2,
    color: Colors.textPrimary,
    letterSpacing: 0.3,
  },
  levelSection: {
    alignItems: 'center',
  },
  levelBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
    borderColor: Colors.gold + '30',
  },
  levelText: {
    ...Typography.bodySmall,
    color: Colors.textPrimary,
    fontWeight: '600',
  },
  xpCard: {
    marginBottom: Spacing.md,
  },
  xpHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  xpTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  xpIconContainer: {
    width: 28,
    height: 28,
    borderRadius: BorderRadius.sm,
    backgroundColor: Colors.mint + '20',
    alignItems: 'center',
    justifyContent: 'center',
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
    position: 'relative',
  },
  progressBar: {
    height: '100%',
    borderRadius: BorderRadius.full,
  },
  progressGlow: {
    position: 'absolute',
    top: 2,
    left: 2,
    right: 2,
    height: 3,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: BorderRadius.full,
  },
  xpFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  xpSubtext: {
    ...Typography.caption,
    color: Colors.textSecondary,
  },
  xpPercentage: {
    ...Typography.caption,
    color: Colors.mint,
    fontWeight: '600',
  },
  statsGrid: {
    flexDirection: 'row',
    gap: Spacing.md,
    marginBottom: Spacing.lg,
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: Spacing.lg,
  },
  statIconContainer: {
    marginBottom: Spacing.md,
  },
  statIcon: {
    width: 56,
    height: 56,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statValue: {
    ...Typography.h2,
    color: Colors.textPrimary,
    fontWeight: '700',
    marginBottom: 4,
  },
  statLabel: {
    ...Typography.caption,
    color: Colors.textSecondary,
    marginBottom: Spacing.sm,
  },
  statTrend: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.success + '15',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: BorderRadius.full,
  },
  statTrendText: {
    ...Typography.caption,
    color: Colors.success,
    fontWeight: '600',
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
  achievementsScroll: {
    paddingRight: Spacing.md,
    gap: Spacing.md,
  },
  achievementCard: {
    width: BADGE_SIZE,
    padding: Spacing.md,
  },
  achievementCardLocked: {
    opacity: 0.5,
  },
  achievementContent: {
    alignItems: 'center',
  },
  achievementIconBg: {
    width: 56,
    height: 56,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.sm,
  },
  achievementIconLocked: {
    backgroundColor: Colors.charcoalLight,
  },
  achievementEmoji: {
    fontSize: 28,
  },
  achievementTitle: {
    ...Typography.caption,
    color: Colors.textPrimary,
    fontWeight: '600',
    textAlign: 'center',
    lineHeight: 16,
  },
  achievementTitleLocked: {
    color: Colors.textMuted,
  },
  unlockedBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: Colors.success + '20',
    borderRadius: BorderRadius.full,
    padding: 2,
  },
  lockedBadge: {
    marginTop: Spacing.xs,
  },
  settingsCard: {
    paddingVertical: Spacing.sm,
  },
  settingsItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.sm,
  },
  settingsIconContainer: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  settingsContent: {
    flex: 1,
  },
  settingsTitle: {
    ...Typography.body,
    color: Colors.textPrimary,
    fontWeight: '600',
  },
  settingsSubtitle: {
    ...Typography.caption,
    color: Colors.textMuted,
    marginTop: 2,
  },
  settingsArrow: {
    width: 32,
    height: 32,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.glassDark,
    alignItems: 'center',
    justifyContent: 'center',
  },
  settingsDivider: {
    height: 1,
    backgroundColor: Colors.glassBorder,
    marginLeft: 60,
  },
  footer: {
    alignItems: 'center',
    paddingVertical: Spacing.xl,
    marginTop: Spacing.md,
  },
  footerLogo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: Spacing.sm,
  },
  footerLogoGradient: {
    width: 32,
    height: 32,
    borderRadius: BorderRadius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  footerAppName: {
    ...Typography.h3,
    color: Colors.textPrimary,
    fontWeight: '700',
  },
  footerVersion: {
    ...Typography.caption,
    color: Colors.textMuted,
    marginBottom: 4,
  },
  footerTagline: {
    ...Typography.caption,
    color: Colors.textSecondary,
  },
});
