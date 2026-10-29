import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, typography, spacing, radius } from '@/theme';

export const SecureNotice: React.FC = () => {
  return (
    <View style={styles.container}>
      <Ionicons name="lock-closed-outline" size={16} color={colors.primary} />
      <Text style={styles.text}>
        Your data is encrypted & HIPAA-compliant protected.
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primaryLight,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
    marginTop: spacing.lg,
  },
  text: {
    ...typography.caption,
    color: colors.primary,
    fontWeight: '600',
    marginLeft: spacing.xs,
    flex: 1,
  },
});
