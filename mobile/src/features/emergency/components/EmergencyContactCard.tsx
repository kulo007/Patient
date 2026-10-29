import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Card, StatusBadge } from '@/components/common';
import { EmergencyContactInfo } from '../mocks/emergency.mock';
import { colors, typography, spacing, radius } from '@/theme';

export interface EmergencyContactCardProps {
  contact: EmergencyContactInfo;
  onCall: () => void;
  onNavigate: () => void;
}

export const EmergencyContactCard: React.FC<EmergencyContactCardProps> = ({
  contact,
  onCall,
  onNavigate,
}) => {
  return (
    <Card style={styles.card} variant="elevated">
      <View style={styles.topRow}>
        <View style={styles.badgeGroup}>
          <StatusBadge label={contact.serviceType.replace('_', ' ')} variant="error" />
          {contact.isAvailable24x7 ? (
            <StatusBadge label="24x7 OPEN" variant="success" />
          ) : null}
        </View>
      </View>

      <Text style={styles.name}>{contact.name}</Text>
      <Text style={styles.hospital}>{contact.hospitalName}</Text>
      <Text style={styles.address}>{contact.locationAddress}</Text>

      {contact.availableBedsCount !== undefined ? (
        <View style={styles.bedsRow}>
          <Ionicons name="bed-outline" size={16} color={colors.primary} />
          <Text style={styles.bedsText}>
            Casualty Beds: <Text style={styles.bold}>{contact.availableBedsCount} Available</Text>
            {contact.icuBedsCount ? ` (${contact.icuBedsCount} ICU)` : ''}
          </Text>
        </View>
      ) : null}

      <View style={styles.actionsRow}>
        <TouchableOpacity onPress={onNavigate} style={styles.navBtn}>
          <Ionicons name="navigate-outline" size={18} color={colors.primary} />
          <Text style={styles.navText}>GPS Directions</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={onCall} style={styles.callBtn}>
          <Ionicons name="call" size={18} color={colors.textInverse} />
          <Text style={styles.callText}>Call {contact.displayPhone}</Text>
        </TouchableOpacity>
      </View>
    </Card>
  );
};

const styles = StyleSheet.create({
  card: {
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  topRow: {
    marginBottom: spacing.xs,
  },
  badgeGroup: {
    flexDirection: 'row',
    gap: spacing.xs,
  },
  name: {
    ...typography.h3,
    color: colors.text,
    marginTop: spacing.xs,
  },
  hospital: {
    ...typography.bodyMedium,
    color: colors.primary,
    fontWeight: '600',
  },
  address: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 2,
  },
  bedsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.surfaceSecondary,
    padding: spacing.sm,
    borderRadius: radius.md,
    marginTop: spacing.sm,
  },
  bedsText: {
    ...typography.caption,
    color: colors.text,
  },
  bold: {
    fontWeight: '700',
    color: colors.success,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.md,
    paddingTop: spacing.xs,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  navBtn: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.primaryLight,
    height: 42,
    borderRadius: radius.md,
    gap: 4,
  },
  navText: {
    ...typography.bodySmall,
    fontWeight: '700',
    color: colors.primary,
  },
  callBtn: {
    flex: 1.5,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.error,
    height: 42,
    borderRadius: radius.md,
    gap: 6,
  },
  callText: {
    ...typography.bodySmall,
    fontWeight: '700',
    color: colors.textInverse,
  },
});
