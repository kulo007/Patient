import React from 'react';
import { View, Text, StyleSheet, ViewStyle, StyleProp } from 'react-native';
import { colors, typography, radius, spacing } from '../../theme';

export type StatusVariant = 'success' | 'warning' | 'error' | 'info' | 'neutral';

export interface StatusBadgeProps {
  label: string;
  variant?: StatusVariant;
  style?: StyleProp<ViewStyle>;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  label,
  variant = 'neutral',
  style,
}) => {
  const getVariantStyles = () => {
    switch (variant) {
      case 'success':
        return {
          bg: colors.successBackground,
          text: colors.success,
        };
      case 'warning':
        return {
          bg: colors.warningBackground,
          text: colors.warning,
        };
      case 'error':
        return {
          bg: colors.errorBackground,
          text: colors.error,
        };
      case 'info':
        return {
          bg: colors.infoBackground,
          text: colors.info,
        };
      case 'neutral':
      default:
        return {
          bg: colors.surfaceSecondary,
          text: colors.textSecondary,
        };
    }
  };

  const currentVariant = getVariantStyles();

  return (
    <View style={[styles.badge, { backgroundColor: currentVariant.bg }, style]}>
      <Text style={[styles.label, { color: currentVariant.text }]}>{label}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xxs,
    borderRadius: radius.sm,
    alignSelf: 'flex-start',
  },
  label: {
    ...typography.caption,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
});
