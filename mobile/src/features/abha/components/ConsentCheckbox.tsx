import React from 'react';
import {
  TouchableOpacity,
  View,
  Text,
  StyleSheet,
  ViewStyle,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, typography, spacing, radius } from '@/theme';

export interface ConsentCheckboxProps {
  checked: boolean;
  onToggle: (next: boolean) => void;
  label: string;
  error?: string;
  style?: ViewStyle;
}

export const ConsentCheckbox: React.FC<ConsentCheckboxProps> = ({
  checked,
  onToggle,
  label,
  error,
  style,
}) => {
  return (
    <View style={[styles.wrapper, style]}>
      <TouchableOpacity
        style={styles.container}
        onPress={() => onToggle(!checked)}
        activeOpacity={0.7}
        accessibilityRole="checkbox"
        accessibilityState={{ checked }}
      >
        <View
          style={[
            styles.box,
            checked && styles.boxChecked,
            Boolean(error) && styles.boxError,
          ]}
        >
          {checked ? (
            <Ionicons name="checkmark" size={16} color={colors.textInverse} />
          ) : null}
        </View>
        <Text style={styles.label}>{label}</Text>
      </TouchableOpacity>
      {error ? <Text style={styles.errorText}>{error}</Text> : null}
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    marginVertical: spacing.md,
  },
  container: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  box: {
    width: 22,
    height: 22,
    borderRadius: radius.sm,
    borderWidth: 2,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.sm,
    marginTop: 2,
  },
  boxChecked: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  boxError: {
    borderColor: colors.error,
  },
  label: {
    flex: 1,
    ...typography.bodySmall,
    color: colors.textSecondary,
    lineHeight: 20,
  },
  errorText: {
    ...typography.caption,
    color: colors.error,
    marginTop: 4,
    marginLeft: 30,
  },
});
