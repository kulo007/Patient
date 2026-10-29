import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { QueueTimelineStep } from '../mocks/queue.mock';
import { colors, typography, spacing, radius } from '@/theme';

export interface QueueTimelineProps {
  timeline: QueueTimelineStep[];
}

export const QueueTimeline: React.FC<QueueTimelineProps> = ({ timeline }) => {
  return (
    <View style={styles.container}>
      <Text style={styles.sectionTitle}>Queue Progress Timeline</Text>
      {timeline.map((step, idx) => {
        const isLast = idx === timeline.length - 1;
        const isCompleted = step.status === 'COMPLETED';
        const isInProgress = step.status === 'IN_PROGRESS';

        return (
          <View key={step.id} style={styles.stepRow}>
            <View style={styles.indicatorCol}>
              <View
                style={[
                  styles.dot,
                  isCompleted && styles.dotCompleted,
                  isInProgress && styles.dotInProgress,
                ]}
              >
                <Ionicons
                  name={
                    isCompleted
                      ? 'checkmark'
                      : isInProgress
                      ? 'time'
                      : 'ellipse'
                  }
                  size={12}
                  color={
                    isCompleted || isInProgress
                      ? colors.textInverse
                      : colors.textMuted
                  }
                />
              </View>
              {!isLast ? <View style={[styles.line, isCompleted && styles.lineCompleted]} /> : null}
            </View>

            <View style={styles.contentCol}>
              <View style={styles.stepHeader}>
                <Text style={[styles.stepTitle, isInProgress && styles.textInProgress]}>{step.title}</Text>
                <Text style={styles.stepTime}>{step.time}</Text>
              </View>
              <Text style={styles.stepDesc}>{step.description}</Text>
            </View>
          </View>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: spacing.md,
  },
  sectionTitle: {
    ...typography.h4,
    color: colors.text,
    marginBottom: spacing.md,
  },
  stepRow: {
    flexDirection: 'row',
    marginBottom: spacing.md,
  },
  indicatorCol: {
    alignItems: 'center',
    marginRight: spacing.md,
    width: 24,
  },
  dot: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: colors.surfaceSecondary,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  dotCompleted: {
    backgroundColor: colors.success,
    borderColor: colors.success,
  },
  dotInProgress: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  line: {
    width: 2,
    flex: 1,
    backgroundColor: colors.border,
    marginTop: 4,
  },
  lineCompleted: {
    backgroundColor: colors.success,
  },
  contentCol: {
    flex: 1,
    backgroundColor: colors.surface,
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  stepHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  stepTitle: {
    ...typography.bodyMedium,
    fontWeight: '700',
    color: colors.text,
  },
  textInProgress: {
    color: colors.primary,
  },
  stepTime: {
    ...typography.caption,
    color: colors.textMuted,
  },
  stepDesc: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 2,
  },
});
