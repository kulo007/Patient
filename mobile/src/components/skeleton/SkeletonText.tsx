import React from 'react';
import { View, StyleSheet, StyleProp, ViewStyle, DimensionValue } from 'react-native';
import { Skeleton } from './Skeleton';
import { radius } from '@/theme/radius';

export interface SkeletonTextProps {
  lines?: number;
  lineHeight?: number;
  gap?: number;
  lastLineWidth?: DimensionValue;
  style?: StyleProp<ViewStyle>;
}

export const SkeletonText: React.FC<SkeletonTextProps> = ({
  lines = 2,
  lineHeight = 14,
  gap = 8,
  lastLineWidth = '60%',
  style,
}) => {
  return (
    <View style={[styles.container, style]}>
      {Array.from({ length: lines }).map((_, index) => {
        const isLast = index === lines - 1;
        return (
          <Skeleton
            key={`sk-line-${index}`}
            width={isLast && lines > 1 ? lastLineWidth : '100%'}
            height={lineHeight}
            borderRadius={radius.xs}
            style={index > 0 ? { marginTop: gap } : undefined}
          />
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
});
