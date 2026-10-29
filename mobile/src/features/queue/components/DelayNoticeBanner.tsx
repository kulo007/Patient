import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Card, PrimaryButton } from '@/components/common';
import { colors, typography, spacing } from '@/theme';

export interface DelayNoticeBannerProps {
  delayMinutes: number;
  onAcknowledge: () => void;
  acknowledged?: boolean;
}

export const DelayNoticeBanner: React.FC<DelayNoticeBannerProps> = ({
  delayMinutes,
  onAcknowledge,
  acknowledged = false,
}) => {
  return (
    <Card style={styles.card} variant="outlined">
      <View style={styles.header}>
        <Ionicons name="warning-outline" size={20} color={colors.warning} />
        <Text style={styles.title}>Doctor Delayed (~{delayMinutes} Mins)</Text>
      </View>
      <Text style={styles.message}>
        Dr. Sarah is attending to an emergency procedure. Your revised estimated consultation time has been adjusted.
      </Text>
      {!acknowledged ? (
        <PrimaryButton
          title="Acknowledge Delay Notice"
          onPress={onAcknowledge}
          style={styles.ackButton}
          fullWidth={false}
        />
      ) : (
        <View style={styles.ackBadge}>
          <Ionicons name="checkmark-circle" size={16} color={colors.success} />
          <Text style={styles.ackText}>Notice Acknowledged</Text>
        </View>
      )}
    </Card>
  );
};

const styles = StyleSheet.create({
  card: {
    padding: spacing.md,
    backgroundColor: colors.warningBackground,
    borderColor: colors.warning,
    marginBottom: spacing.md,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginBottom: spacing.xs,
  },
  title: {
    ...typography.h4,
    color: colors.warning,
  },
  message: {
    ...typography.bodySmall,
    color: colors.textSecondary,
    marginBottom: spacing.sm,
  },
  ackButton: {
    backgroundColor: colors.warning,
    height: 38,
    alignSelf: 'flex-start',
  },
  ackBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  ackText: {
    ...typography.caption,
    fontWeight: '600',
    color: colors.success,
  },
});
