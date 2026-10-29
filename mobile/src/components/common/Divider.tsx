import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { colors, spacing } from '../../theme';

export interface DividerProps {
  color?: string;
  height?: number;
  marginVertical?: keyof typeof spacing;
  style?: ViewStyle;
}

export const Divider: React.FC<DividerProps> = ({
  color = colors.divider,
  height = 1,
  marginVertical = 'md',
  style,
}) => {
  return (
    <View
      style={[
        styles.divider,
        {
          backgroundColor: color,
          height,
          marginVertical: spacing[marginVertical],
        },
        style,
      ]}
    />
  );
};

const styles = StyleSheet.create({
  divider: {
    width: '100%',
  },
});
