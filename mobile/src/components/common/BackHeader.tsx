import React from 'react';
import { TouchableOpacity, StyleSheet, ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppHeader, AppHeaderProps } from './AppHeader';
import { colors } from '../../theme';

export interface BackHeaderProps extends Omit<AppHeaderProps, 'leftAction'> {
  onBackPress?: () => void;
  backIconColor?: string;
  style?: ViewStyle;
}

export const BackHeader: React.FC<BackHeaderProps> = ({
  onBackPress,
  backIconColor = colors.text,
  ...headerProps
}) => {
  const leftAction = (
    <TouchableOpacity
      onPress={onBackPress}
      style={styles.backButton}
      hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
      accessibilityRole="button"
      accessibilityLabel="Go back"
    >
      <Ionicons name="arrow-back" size={24} color={backIconColor} />
    </TouchableOpacity>
  );

  return <AppHeader leftAction={leftAction} {...headerProps} />;
};

const styles = StyleSheet.create({
  backButton: {
    padding: 4,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
