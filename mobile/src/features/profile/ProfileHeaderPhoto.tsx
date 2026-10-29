import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Avatar } from '@/components/common/Avatar';
import { colors, typography, spacing, radius } from '@/theme';

export interface ProfileHeaderPhotoProps {
  name: string;
  avatarUrl?: string | null;
  medicalId?: string;
  onEditPhotoPress?: () => void;
  onRemovePhotoPress?: () => void;
}

export const ProfileHeaderPhoto: React.FC<ProfileHeaderPhotoProps> = ({
  name,
  avatarUrl,
  medicalId = 'PID-8849-2026',
  onEditPhotoPress,
  onRemovePhotoPress,
}) => {
  return (
    <View style={styles.container}>
      <View style={styles.avatarWrapper}>
        <TouchableOpacity
          onPress={onEditPhotoPress}
          activeOpacity={onEditPhotoPress ? 0.8 : 1}
          disabled={!onEditPhotoPress}
        >
          <Avatar name={name} source={avatarUrl} size={96} showInitials={false} />
        </TouchableOpacity>

        {/* Camera badge — always visible when handler is provided */}
        {onEditPhotoPress ? (
          <TouchableOpacity onPress={onEditPhotoPress} style={styles.cameraBadge}>
            <Ionicons name="camera" size={16} color={colors.textInverse} />
          </TouchableOpacity>
        ) : null}

        {/* Remove badge — only visible when a photo exists */}
        {avatarUrl && onRemovePhotoPress ? (
          <TouchableOpacity onPress={onRemovePhotoPress} style={styles.removeBadge}>
            <Ionicons name="close" size={12} color={colors.textInverse} />
          </TouchableOpacity>
        ) : null}
      </View>

      {/* Upload hint text below photo */}
      {onEditPhotoPress ? (
        <Text style={styles.uploadHint}>
          {avatarUrl ? 'Tap photo to change' : 'Tap to upload photo'}
        </Text>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    marginVertical: spacing.md,
  },
  avatarWrapper: {
    position: 'relative',
    marginBottom: spacing.xs,
  },
  cameraBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: colors.primary,
    width: 30,
    height: 30,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: colors.surface,
  },
  removeBadge: {
    position: 'absolute',
    top: -2,
    right: -2,
    backgroundColor: colors.error || '#FF3B30',
    width: 22,
    height: 22,
    borderRadius: 11,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: colors.surface,
  },
  medicalIdBadge: {
    ...typography.caption,
    fontWeight: '600',
    color: colors.primary,
    backgroundColor: colors.primaryLight,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xxs,
    borderRadius: radius.full,
    marginTop: spacing.xs,
  },
  uploadHint: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
});
