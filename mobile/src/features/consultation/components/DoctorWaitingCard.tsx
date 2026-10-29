import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Card, Avatar, StatusBadge } from '@/components/common';
import { WaitingRoomSession } from '../mocks/waitingRoom.mock';
import { colors, typography, spacing } from '@/theme';

export interface DoctorWaitingCardProps {
  session: WaitingRoomSession;
}

export const DoctorWaitingCard: React.FC<DoctorWaitingCardProps> = ({ session }) => {
  const isReady = session.status === 'DOCTOR_READY';

  return (
    <Card style={styles.card} variant="elevated">
      <View style={styles.topRow}>
        <Avatar name={session.doctorName} source={session.doctorAvatarUrl} size={64} />
        <View style={styles.infoGroup}>
          <Text style={styles.name}>{session.doctorName}</Text>
          <Text style={styles.specialty}>{session.doctorSpecialty}</Text>
          <View style={styles.badgeMargin}>
            <StatusBadge
              label={isReady ? 'DOCTOR IS READY' : 'DOCTOR IN PREVIOUS SESSION'}
              variant={isReady ? 'success' : 'warning'}
            />
          </View>
        </View>
      </View>

      <Text style={styles.noticeText}>
        {isReady
          ? 'Dr. Sarah is waiting in the secure video room. Click below to enter your consultation.'
          : `Estimated wait: ~${session.estimatedWaitMinutes} mins. Please keep this screen open.`}
      </Text>
    </Card>
  );
};

const styles = StyleSheet.create({
  card: {
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  infoGroup: {
    marginLeft: spacing.md,
    flex: 1,
  },
  name: {
    ...typography.h3,
    color: colors.text,
  },
  specialty: {
    ...typography.bodyMedium,
    color: colors.primary,
    fontWeight: '600',
    marginTop: 2,
  },
  badgeMargin: {
    marginTop: spacing.xs,
  },
  noticeText: {
    ...typography.bodyMedium,
    color: colors.textSecondary,
    marginTop: spacing.md,
    lineHeight: 22,
  },
});
