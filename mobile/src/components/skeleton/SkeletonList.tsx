import React from 'react';
import { View, StyleSheet, StyleProp, ViewStyle } from 'react-native';
import { SkeletonCard } from './SkeletonCard';
import { spacing } from '@/theme/spacing';

export interface SkeletonListProps {
  count?: number;
  renderItem?: (index: number) => React.ReactNode;
  style?: StyleProp<ViewStyle>;
}

export const SkeletonList: React.FC<SkeletonListProps> = ({
  count = 4,
  renderItem,
  style,
}) => {
  return (
    <View style={[styles.container, style]}>
      {Array.from({ length: count }).map((_, index) => (
        <React.Fragment key={`sk-item-${index}`}>
          {renderItem ? renderItem(index) : <SkeletonCard />}
        </React.Fragment>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
});
