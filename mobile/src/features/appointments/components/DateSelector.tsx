import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { AvailableDate } from '@/api/appointment.api';
import { colors, typography, spacing, radius } from '@/theme';

export interface DateSelectorProps {
  dates: AvailableDate[];
  selectedDate: string;
  onSelectDate: (date: string) => void;
}

export const DateSelector: React.FC<DateSelectorProps> = ({
  dates,
  selectedDate,
  onSelectDate,
}) => {
  return (
    <View style={styles.container}>
      <Text style={styles.sectionTitle}>Select Date</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        {dates.map((d) => {
          const isSelected = selectedDate === d.date;
          return (
            <TouchableOpacity
              key={d.date}
              onPress={() => d.isAvailable && onSelectDate(d.date)}
              disabled={!d.isAvailable}
              style={[
                styles.dateCard,
                isSelected && styles.selectedCard,
                !d.isAvailable && styles.disabledCard,
              ]}
              activeOpacity={0.7}
            >
              <Text style={[styles.dayName, isSelected && styles.selectedText]}>{d.dayName}</Text>
              <Text style={[styles.dayNumber, isSelected && styles.selectedText]}>{d.dayNumber}</Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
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
  scroll: {
    gap: spacing.xs,
  },
  dateCard: {
    width: 64,
    height: 72,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  selectedCard: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  disabledCard: {
    backgroundColor: colors.surfaceSecondary,
    opacity: 0.5,
  },
  dayName: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  dayNumber: {
    ...typography.h3,
    color: colors.text,
    marginTop: 2,
  },
  selectedText: {
    color: colors.textInverse,
  },
});
