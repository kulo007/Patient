import React from 'react';
import { ScrollView, TouchableOpacity, Text, StyleSheet } from 'react-native';
import { RecordCategory } from '../mocks/vault.mock';
import { colors, typography, spacing, radius } from '@/theme';

export interface RecordCategoryFilterProps {
  selectedCategory: RecordCategory;
  onSelectCategory: (cat: RecordCategory) => void;
}

const CATEGORIES: { label: string; value: RecordCategory }[] = [
  { label: 'All Records', value: 'ALL' },
  { label: 'Prescriptions', value: 'PRESCRIPTION' },
  { label: 'Lab Reports', value: 'LAB_REPORT' },
  { label: 'ECG & Diagnostics', value: 'ECG_DIAGNOSTIC' },
  { label: 'Doctor Notes', value: 'CONSULTATION_NOTE' },
];

export const RecordCategoryFilter: React.FC<RecordCategoryFilterProps> = ({
  selectedCategory,
  onSelectCategory,
}) => {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.container}
    >
      {CATEGORIES.map((c) => {
        const isSelected = selectedCategory === c.value;
        return (
          <TouchableOpacity
            key={c.value}
            onPress={() => onSelectCategory(c.value)}
            style={[styles.chip, isSelected && styles.chipSelected]}
            activeOpacity={0.7}
          >
            <Text style={[styles.text, isSelected && styles.textSelected]}>
              {c.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.xs,
    gap: spacing.xs,
  },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.full,
    backgroundColor: colors.surfaceSecondary,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipSelected: {
    backgroundColor: colors.primaryLight,
    borderColor: colors.primary,
  },
  text: {
    ...typography.caption,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  textSelected: {
    color: colors.primary,
  },
});
