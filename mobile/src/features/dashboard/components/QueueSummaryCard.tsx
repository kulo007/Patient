import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Card, StatusBadge, PrimaryButton } from '@/components/common';
import { ActiveQueueToken } from '../mocks/dashboard.mock';
import { colors, typography, spacing, radius } from '@/theme';

export interface QueueSummaryCardProps {
  queue: ActiveQueueToken;
  onPressTrack: () => void;
}

export const QueueSummaryCard: React.FC<QueueSummaryCardProps> = ({
  queue,
  onPressTrack,
}) => {
  return (
    <Card style={styles.card} variant="elevated">
      <View style={styles.headerRow}>
        <StatusBadge label="LIVE QUEUE TOKEN" variant="success" />
        <Text style={styles.clinicName}>{queue.clinicName}</Text>
      </View>

      <View style={styles.tokenRow}>
        <View>
          <Text style={styles.tokenLabel}>Your Token</Text>
          <Text style={styles.tokenNumber}>{queue.tokenNumber}</Text>
        </View>
        <View style={styles.waitBadge}>
          <Text style={styles.waitTitle}>Est. Wait Time</Text>
          <Text style={styles.waitTime}>~{queue.estimatedWaitMinutes} Mins</Text>
          <Text style={styles.aheadText}>{queue.patientsAhead} patients ahead</Text>
        </View>
      </View>

      <View style={styles.doctorInfo}>
        <Text style={styles.doctorName}>{queue.doctorName}</Text>
        <Text style={styles.doctorSpec}>{queue.doctorSpecialty}</Text>
      </View>

      <PrimaryButton
        title="Track Live Queue Board"
        onPress={onPressTrack}
        style={styles.trackButton}
      />
    </Card>
  );
};

const styles = StyleSheet.create({
  card: {
    padding: spacing.lg,
    backgroundColor: colors.primaryLight,
    borderColor: colors.primary,
    borderWidth: 1,
    marginHorizontal: spacing.lg,
    marginTop: spacing.md,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  clinicName: {
    ...typography.caption,
    color: colors.textSecondary,
    fontWeight: '600',
  },
  tokenRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  tokenLabel: {
    ...typography.bodySmall,
    color: colors.textSecondary,
  },
  tokenNumber: {
    ...typography.h1,
    fontSize: 40,
    color: colors.primary,
    fontWeight: '800',
  },
  waitBadge: {
    backgroundColor: colors.surface,
    padding: spacing.md,
    borderRadius: radius.md,
    alignItems: 'flex-end',
  },
  waitTitle: {
    ...typography.caption,
    color: colors.textMuted,
  },
  waitTime: {
    ...typography.h3,
    color: colors.tertiary,
    fontWeight: '700',
  },
  aheadText: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 2,
  },
  doctorInfo: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: spacing.sm,
    marginBottom: spacing.md,
  },
  doctorName: {
    ...typography.h4,
    color: colors.text,
  },
  doctorSpec: {
    ...typography.bodySmall,
    color: colors.textSecondary,
  },
  trackButton: {
    width: '100%',
  },
});
