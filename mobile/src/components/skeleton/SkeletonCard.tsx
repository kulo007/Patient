import React from 'react';
import { View, StyleSheet, StyleProp, ViewStyle, DimensionValue } from 'react-native';
import { Skeleton } from './Skeleton';
import { colors } from '@/theme/colors';
import { radius } from '@/theme/radius';
import { spacing } from '@/theme/spacing';

export interface SkeletonCardProps {
  height?: DimensionValue;
  style?: StyleProp<ViewStyle>;
  children?: React.ReactNode;
}

export const SkeletonCard: React.FC<SkeletonCardProps> = ({
  height,
  style,
  children,
}) => {
  return (
    <View style={[styles.card, height !== undefined && { height }, style]}>
      {children || (
        <>
          <View style={styles.headerRow}>
            <Skeleton width="40%" height={16} borderRadius={radius.xs} />
            <Skeleton width={60} height={20} borderRadius={radius.full} />
          </View>
          <Skeleton width="75%" height={14} borderRadius={radius.xs} style={styles.middleLine} />
          <Skeleton width="50%" height={12} borderRadius={radius.xs} />
        </>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  middleLine: {
    marginBottom: spacing.sm,
  },
});
