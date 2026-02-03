import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { GlassCard } from '../components/GlassCard';
import { GlassButton } from '../components/GlassButton';
import { Colors, Spacing, Typography, BorderRadius } from '../constants/theme';
import { useApp } from '../context/AppContext';

export default function ClientDetails() {
  const params = useLocalSearchParams();
  const clientId = params.id as string;
  const { getClientById, deleteClient, updateClient } = useApp();

  const client = getClientById(clientId);

  if (!client) {
    return (
      <LinearGradient colors={[Colors.darkCharcoal, Colors.charcoal]} style={styles.container}>
        <View style={styles.errorContainer}>
          <Ionicons name="alert-circle" size={64} color={Colors.danger} />
          <Text style={styles.errorText}>Client not found</Text>
          <GlassButton title="Go Back" onPress={() => router.back()} style={{ marginTop: 20 }} />
        </View>
      </LinearGradient>
    );
  }

  const handleDelete = () => {
    Alert.alert(
      'Delete Client',
      `Are you sure you want to delete ${client.name}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            await deleteClient(client.id);
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            router.back();
          },
        },
      ]
    );
  };

  const handleStatusChange = async (newStatus: 'lead' | 'in_progress' | 'completed') => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    await updateClient(client.id, { status: newStatus });
    Alert.alert('Status Updated', `Client status changed to ${newStatus.replace('_', ' ')}`);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'lead':
        return Colors.info;
      case 'in_progress':
        return Colors.warning;
      case 'completed':
        return Colors.success;
      default:
        return Colors.textMuted;
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'lead':
        return 'Lead';
      case 'in_progress':
        return 'In Progress';
      case 'completed':
        return 'Completed';
      default:
        return status;
    }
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
          <TouchableOpacity onPress={handleDelete}>
            <Ionicons name="trash-outline" size={24} color={Colors.danger} />
          </TouchableOpacity>
        </View>

        {/* Profile */}
        <GlassCard style={styles.profileCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {client.name.split(' ').slice(0, 2).map(n => n[0]).join('')}
            </Text>
          </View>
          <Text style={styles.clientName}>{client.name}</Text>
          <Text style={styles.clientCompany}>{client.company || 'No company'}</Text>
          <View style={[styles.statusBadge, { backgroundColor: getStatusColor(client.status) + '20' }]}>
            <View style={[styles.statusDot, { backgroundColor: getStatusColor(client.status) }]} />
            <Text style={[styles.statusText, { color: getStatusColor(client.status) }]}>
              {getStatusLabel(client.status)}
            </Text>
          </View>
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
            <InfoRow icon="mail" label="Email" value={client.email || 'Not provided'} />
            <View style={styles.divider} />
            <InfoRow icon="call" label="Phone" value={client.phone || 'Not provided'} />
          </GlassCard>
        </View>

        {/* Notes */}
        {client.notes && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Notes</Text>
            <GlassCard>
              <Text style={styles.notesText}>{client.notes}</Text>
            </GlassCard>
          </View>
        )}

        {/* Pipeline Status */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Pipeline Status</Text>
          <GlassCard>
            <View style={styles.pipelineOptions}>
              {(['lead', 'in_progress', 'completed'] as const).map((status) => (
                <TouchableOpacity
                  key={status}
                  style={[
                    styles.pipelineOption,
                    client.status === status && styles.pipelineOptionActive,
                    client.status === status && { borderColor: getStatusColor(status) },
                  ]}
                  onPress={() => handleStatusChange(status)}
                >
                  <View style={[styles.pipelineIcon, { backgroundColor: getStatusColor(status) + '20' }]}>
                    <Ionicons
                      name={status === 'lead' ? 'person-add' : status === 'in_progress' ? 'time' : 'checkmark-circle'}
                      size={20}
                      color={getStatusColor(status)}
                    />
                  </View>
                  <Text style={[
                    styles.pipelineText,
                    client.status === status && styles.pipelineTextActive
                  ]}>
                    {getStatusLabel(status)}
                  </Text>
                  {client.status === status && (
                    <Ionicons name="checkmark" size={20} color={getStatusColor(status)} />
                  )}
                </TouchableOpacity>
              ))}
            </View>
          </GlassCard>
        </View>

        {/* AI Coming Soon Card */}
        <View style={styles.section}>
          <GlassCard style={styles.aiComingSoonCard}>
            <View style={styles.aiComingSoonContent}>
              <View style={styles.aiComingSoonIcon}>
                <Ionicons name="sparkles" size={24} color={Colors.gold} />
              </View>
              <View style={styles.aiComingSoonText}>
                <Text style={styles.aiComingSoonTitle}>AI Email Draft</Text>
                <Text style={styles.aiComingSoonSubtitle}>Coming Soon</Text>
              </View>
              <View style={styles.comingSoonBadge}>
                <Text style={styles.comingSoonBadgeText}>SOON</Text>
              </View>
            </View>
          </GlassCard>
        </View>

        {/* Actions */}
        <View style={styles.actions}>
          <GlassButton
            title="Delete Client"
            onPress={handleDelete}
            variant="danger"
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
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.xl,
  },
  errorText: {
    ...Typography.h3,
    color: Colors.textPrimary,
    marginTop: Spacing.md,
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
    textAlign: 'center',
  },
  clientCompany: {
    ...Typography.body,
    color: Colors.textSecondary,
    marginBottom: Spacing.md,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    gap: 8,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  statusText: {
    ...Typography.bodySmall,
    fontWeight: '600',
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
  pipelineOptions: {
    gap: Spacing.sm,
  },
  pipelineOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.md,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.charcoalLight,
    borderWidth: 1,
    borderColor: Colors.glassBorder,
    gap: Spacing.md,
  },
  pipelineOptionActive: {
    backgroundColor: Colors.glassDark,
    borderWidth: 2,
  },
  pipelineIcon: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pipelineText: {
    ...Typography.body,
    color: Colors.textSecondary,
    fontWeight: '600',
    flex: 1,
  },
  pipelineTextActive: {
    color: Colors.textPrimary,
  },
  aiComingSoonCard: {
    padding: Spacing.md,
  },
  aiComingSoonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  aiComingSoonIcon: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.gold + '20',
    alignItems: 'center',
    justifyContent: 'center',
  },
  aiComingSoonText: {
    flex: 1,
  },
  aiComingSoonTitle: {
    ...Typography.body,
    color: Colors.textPrimary,
    fontWeight: '600',
  },
  aiComingSoonSubtitle: {
    ...Typography.caption,
    color: Colors.textMuted,
  },
  comingSoonBadge: {
    backgroundColor: Colors.gold + '20',
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
    borderColor: Colors.gold + '40',
  },
  comingSoonBadgeText: {
    ...Typography.caption,
    color: Colors.gold,
    fontWeight: '700',
    fontSize: 10,
  },
  actions: {
    gap: Spacing.md,
    marginTop: Spacing.md,
  },
  actionButton: {
    width: '100%',
  },
});
