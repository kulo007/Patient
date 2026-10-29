import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Avatar } from '@/components/common/Avatar';
import { IconButton } from '@/components/common/IconButton';
import { colors, typography, spacing } from '@/theme';

export interface DashboardHeaderProps {
  patientName: string;
  avatarUrl?: string | null;
  unreadCount?: number;
  onNotificationPress: () => void;
  onProfilePress?: () => void;
}

export const DashboardHeader: React.FC<DashboardHeaderProps> = ({
  patientName,
  avatarUrl,
  unreadCount = 0,
  onNotificationPress,
  onProfilePress,
}) => {
  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={styles.leftGroup}
        onPress={onProfilePress}
        activeOpacity={onProfilePress ? 0.7 : 1}
      >
        <Avatar name={patientName} source={avatarUrl} size={44} />
        <View style={styles.textGroup}>
          <Text style={styles.greeting}>Good day 👋</Text>
          <Text style={styles.name} numberOfLines={1}>{patientName}</Text>
        </View>
      </TouchableOpacity>
      <View style={styles.iconWrapper}>
        <IconButton
          name="notifications-outline"
          onPress={onNotificationPress}
          size={22}
          color={colors.text}
          backgroundColor={colors.surfaceSecondary}
        />
        {unreadCount > 0 ? (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{unreadCount}</Text>
          </View>
        ) : null}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  leftGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  textGroup: {
    marginLeft: spacing.md,
    flex: 1,
  },
  greeting: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  name: {
    ...typography.h3,
    color: colors.text,
  },
  iconWrapper: {
    position: 'relative',
  },
  badge: {
    position: 'absolute',
    top: -2,
    right: -2,
    backgroundColor: colors.error,
    borderRadius: 9,
    minWidth: 18,
    height: 18,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  badgeText: {
    ...typography.caption,
    fontSize: 10,
    fontWeight: '700',
    color: colors.textInverse,
  },
});
