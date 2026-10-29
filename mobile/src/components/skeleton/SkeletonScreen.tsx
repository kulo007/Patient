import React from 'react';
import { View, ScrollView, StyleSheet, StyleProp, ViewStyle } from 'react-native';
import { spacing } from '@/theme/spacing';
import { colors } from '@/theme/colors';

export interface SkeletonScreenProps {
  children: React.ReactNode;
  scrollable?: boolean;
  style?: StyleProp<ViewStyle>;
  contentContainerStyle?: StyleProp<ViewStyle>;
}

export const SkeletonScreen: React.FC<SkeletonScreenProps> = ({
  children,
  scrollable = true,
  style,
  contentContainerStyle,
}) => {
  if (!scrollable) {
    return <View style={[styles.container, styles.padded, style]}>{children}</View>;
  }

  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      style={[styles.container, style]}
      contentContainerStyle={[styles.padded, contentContainerStyle]}
    >
      {children}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  padded: {
    padding: spacing.lg,
  },
});
