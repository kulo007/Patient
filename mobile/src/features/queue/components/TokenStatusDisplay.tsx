import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Card, StatusBadge } from '@/components/common';
import { DetailedQueueSnapshot } from '../mocks/queue.mock';
import { colors, typography, spacing, radius } from '@/theme';

export interface TokenStatusDisplayProps {
  snapshot: DetailedQueueSnapshot;
}

export const TokenStatusDisplay: React.FC<TokenStatusDisplayProps> = ({ snapshot }) => {
  return (
    <Card style={styles.card} variant="elevated">
      <View style={styles.topRow}>
        <View>
          <Text style={styles.label}>Your Token Number</Text>
          <Text style={styles.tokenNumber}>#{snapshot.myTokenNumber}</Text>
        </View>
        <StatusBadge
          label={snapshot.connectionStatus === 'CONNECTED' ? 'LIVE STREAM' : 'OFFLINE'}
          variant={snapshot.connectionStatus === 'CONNECTED' ? 'success' : 'warning'}
        />
      </View>

      <View style={styles.statsRow}>
        <View style={styles.statBox}>
          <Text style={styles.statNumber}>#{snapshot.currentlyServing}</Text>
          <Text style={styles.statLabel}>Currently Serving</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statBox}>
          <Text style={[styles.statNumber, { color: colors.tertiary }]}>{snapshot.tokensAhead}</Text>
          <Text style={styles.statLabel}>Patients Ahead</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statBox}>
          <Text style={[styles.statNumber, { color: colors.primary }]}>~{snapshot.estimatedWaitMinutes}m</Text>
          <Text style={styles.statLabel}>Est. Wait Time</Text>
        </View>
      </View>

      <View style={styles.doctorBar}>
        <Text style={styles.doctorName}>{snapshot.doctorName}</Text>
        <Text style={styles.roomText}>{snapshot.roomNumber}</Text>
      </View>
    </Card>
  );
};

const styles = StyleSheet.create({
  card: {
    padding: spacing.lg,
    backgroundColor: colors.surface,
    marginBottom: spacing.md,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.md,
  },
  label: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  tokenNumber: {
    ...typography.h1,
    fontSize: 48,
    color: colors.primary,
    fontWeight: '800',
  },
  statsRow: {
    flexDirection: 'row',
    backgroundColor: colors.surfaceSecondary,
    borderRadius: radius.md,
    paddingVertical: spacing.md,
    justifyContent: 'space-around',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  statBox: {
    alignItems: 'center',
  },
  statNumber: {
    ...typography.h3,
    color: colors.text,
    fontWeight: '700',
  },
  statLabel: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 2,
  },
  statDivider: {
    width: 1,
    height: 28,
    backgroundColor: colors.border,
  },
  doctorBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: spacing.sm,
  },
  doctorName: {
    ...typography.bodyMedium,
    fontWeight: '700',
    color: colors.text,
  },
  roomText: {
    ...typography.caption,
    fontWeight: '600',
    color: colors.primary,
  },
});
