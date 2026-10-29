import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Avatar } from '@/components/common/Avatar';
import { colors, typography, spacing, radius } from '@/theme';

export interface RemoteVideoViewProps {
  doctorName: string;
  specialty: string;
  isCallConnected: boolean;
}

export const RemoteVideoView: React.FC<RemoteVideoViewProps> = ({
  doctorName,
  specialty,
  isCallConnected,
}) => {
  return (
    <View style={styles.container}>
      <View style={styles.placeholderBox}>
        <Avatar name={doctorName} size={96} />
        <Text style={styles.nameText}>{doctorName}</Text>
        <Text style={styles.specialtyText}>{specialty}</Text>
        <View style={styles.statusBadge}>
          <Ionicons
            name={isCallConnected ? 'videocam' : 'sync-outline'}
            size={16}
            color={colors.primary}
          />
          <Text style={styles.statusText}>
            {isCallConnected ? 'HD Video Feed Active' : 'Connecting Stream...'}
          </Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#111827',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: radius.xl,
    overflow: 'hidden',
  },
  placeholderBox: {
    alignItems: 'center',
    padding: spacing.xl,
  },
  nameText: {
    ...typography.h2,
    color: colors.textInverse,
    marginTop: spacing.md,
  },
  specialtyText: {
    ...typography.bodyMedium,
    color: colors.primary,
    marginTop: 2,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.full,
    marginTop: spacing.lg,
    gap: spacing.xs,
  },
  statusText: {
    ...typography.caption,
    color: colors.textInverse,
    fontWeight: '600',
  },
});
