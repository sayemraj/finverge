import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { GlassCard } from '../components/GlassCard';
import { GlassButton } from '../components/GlassButton';
import { Colors, Spacing, Typography, BorderRadius } from '../constants/theme';

export default function ClientDetails() {
  const params = useLocalSearchParams();

  // Mock client data - in production, fetch based on clientId
  const client = {
    name: 'John Smith',
    email: 'john@example.com',
    phone: '+1 234 567 8900',
    company: 'Tech Corp',
    dealValue: 15000,
    status: 'lead',
    notes: 'Interested in premium package. Follow up next week.',
  };

  const handleDraftEmail = () => {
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
          <Text style={styles.title}>Client Details</Text>
          <TouchableOpacity>
            <Ionicons name="ellipsis-horizontal" size={28} color={Colors.textPrimary} />
          </TouchableOpacity>
        </View>

        {/* Profile */}
        <GlassCard style={styles.profileCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {client.name.split(' ').map(n => n[0]).join('')}
            </Text>
          </View>
          <Text style={styles.clientName}>{client.name}</Text>
          <Text style={styles.clientCompany}>{client.company}</Text>
        </GlassCard>

        {/* Deal Value */}
        <GlassCard style={styles.section}>
          <View style={styles.dealContainer}>
            <Text style={styles.dealLabel}>Deal Value</Text>
            <Text style={styles.dealValue}>${client.dealValue.toLocaleString()}</Text>
          </View>
        </GlassCard>

        {/* Contact Info */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Contact Information</Text>
          <GlassCard>
            <InfoRow icon="mail" label="Email" value={client.email} />
            <View style={styles.divider} />
            <InfoRow icon="call" label="Phone" value={client.phone} />
          </GlassCard>
        </View>

        {/* Notes */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Notes</Text>
          <GlassCard>
            <Text style={styles.notesText}>{client.notes}</Text>
          </GlassCard>
        </View>

        {/* Actions */}
        <View style={styles.actions}>
          <GlassButton
            title="Draft Email with AI"
            onPress={handleDraftEmail}
            style={styles.actionButton}
          />
          <GlassButton
            title="Schedule Meeting"
            onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)}
            variant="secondary"
            style={styles.actionButton}
          />
        </View>

        <View style={{ height: 50 }} />
      </ScrollView>
    </LinearGradient>
  );
}

interface InfoRowProps {
  icon: string;
  label: string;
  value: string;
}

const InfoRow: React.FC<InfoRowProps> = ({ icon, label, value }) => {
  return (
    <View style={styles.infoRow}>
      <View style={styles.infoIcon}>
        <Ionicons name={icon as any} size={20} color={Colors.mint} />
      </View>
      <View style={styles.infoContent}>
        <Text style={styles.infoLabel}>{label}</Text>
        <Text style={styles.infoValue}>{value}</Text>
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
  profileCard: {
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.emerald,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.md,
  },
  avatarText: {
    ...Typography.h1,
    color: Colors.textPrimary,
    fontSize: 36,
  },
  clientName: {
    ...Typography.h2,
    color: Colors.textPrimary,
    marginBottom: 4,
  },
  clientCompany: {
    ...Typography.body,
    color: Colors.textSecondary,
  },
  section: {
    marginBottom: Spacing.md,
  },
  dealContainer: {
    alignItems: 'center',
    paddingVertical: Spacing.sm,
  },
  dealLabel: {
    ...Typography.bodySmall,
    color: Colors.textSecondary,
    marginBottom: 8,
  },
  dealValue: {
    ...Typography.h1,
    color: Colors.mint,
    fontWeight: '700',
  },
  sectionTitle: {
    ...Typography.h3,
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.md,
  },
  infoIcon: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.sm,
    backgroundColor: Colors.glassLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  infoContent: {
    flex: 1,
  },
  infoLabel: {
    ...Typography.caption,
    color: Colors.textMuted,
    marginBottom: 4,
  },
  infoValue: {
    ...Typography.body,
    color: Colors.textPrimary,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.glassBorder,
  },
  notesText: {
    ...Typography.body,
    color: Colors.textPrimary,
    lineHeight: 22,
  },
  actions: {
    gap: Spacing.md,
    marginTop: Spacing.md,
  },
  actionButton: {
    width: '100%',
  },
});
