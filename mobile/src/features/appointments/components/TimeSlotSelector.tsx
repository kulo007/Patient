import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { TimeSlot } from '@/api/appointment.api';
import { colors, typography, spacing, radius } from '@/theme';

export interface TimeSlotSelectorProps {
  slots: TimeSlot[];
  selectedSlotId: string | null;
  onSelectSlot: (slot: TimeSlot) => void;
}

export const TimeSlotSelector: React.FC<TimeSlotSelectorProps> = ({
  slots,
  selectedSlotId,
  onSelectSlot,
}) => {
  return (
    <View style={styles.container}>
      <Text style={styles.sectionTitle}>Select Available Time Slot</Text>
      <View style={styles.grid}>
        {slots.map((s) => {
          const isSelected = selectedSlotId === s.id;
          return (
            <TouchableOpacity
              key={s.id}
              onPress={() => s.isAvailable && onSelectSlot(s)}
              disabled={!s.isAvailable}
              style={[
                styles.slotButton,
                isSelected && styles.selectedSlot,
                !s.isAvailable && styles.disabledSlot,
              ]}
              activeOpacity={0.7}
            >
              <Text
                style={[
                  styles.slotText,
                  isSelected && styles.selectedSlotText,
                  !s.isAvailable && styles.disabledSlotText,
                ]}
              >
                {s.time}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: spacing.lg,
  },
  sectionTitle: {
    ...typography.h4,
    color: colors.text,
    marginBottom: spacing.xs,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  slotButton: {
    width: '31%',
    paddingVertical: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
  },
  selectedSlot: {
    backgroundColor: colors.primaryLight,
    borderColor: colors.primary,
  },
  disabledSlot: {
    backgroundColor: colors.surfaceSecondary,
    borderColor: colors.border,
    opacity: 0.5,
  },
  slotText: {
    ...typography.bodySmall,
    fontWeight: '600',
    color: colors.text,
  },
  selectedSlotText: {
    color: colors.primary,
    fontWeight: '700',
  },
  disabledSlotText: {
    color: colors.textMuted,
    textDecorationLine: 'line-through',
  },
});
