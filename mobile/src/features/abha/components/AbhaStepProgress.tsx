import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors, typography, spacing, radius } from '@/theme';

export interface AbhaStepProgressProps {
  currentStep: number;
  totalSteps: number;
  stepTitle: string;
}

export const AbhaStepProgress: React.FC<AbhaStepProgressProps> = ({
  currentStep,
  totalSteps,
  stepTitle,
}) => {
  const percentage = Math.min(100, Math.round((currentStep / totalSteps) * 100));

  return (
    <View style={styles.container}>
      <View style={styles.labelRow}>
        <Text style={styles.stepIndicator}>
          Step {currentStep} of {totalSteps}
        </Text>
        <Text style={styles.stepTitle} numberOfLines={1}>
          {stepTitle}
        </Text>
      </View>
      <View style={styles.track}>
        <View style={[styles.fill, { width: `${percentage}%` }]} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: spacing.md,
  },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginBottom: spacing.xs,
  },
  stepIndicator: {
    ...typography.caption,
    color: colors.primary,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  stepTitle: {
    ...typography.bodySmall,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  track: {
    height: 6,
    backgroundColor: colors.border,
    borderRadius: radius.full,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    backgroundColor: colors.primary,
    borderRadius: radius.full,
  },
});
