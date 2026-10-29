import React from 'react';
import { View, ScrollView, TouchableOpacity, Text, StyleSheet } from 'react-native';
import { ConsultationType } from '../mocks/doctors.mock';
import { colors, typography, spacing, radius } from '@/theme';

export interface DoctorFilterBarProps {
  selectedType: ConsultationType | 'ALL';
  onSelectType: (type: ConsultationType | 'ALL') => void;
  selectedSpecialty?: string | null;
  onSelectSpecialty?: (specialty: string | null) => void;
  availableSpecialties?: string[];
}

const CONSULTATION_TYPES: { label: string; value: ConsultationType | 'ALL' }[] = [
  { label: 'All', value: 'ALL' },
  { label: 'In-Clinic', value: 'IN_CLINIC' },
  { label: 'Teleconsult', value: 'TELECONSULT' },
];

const DEFAULT_SPECIALTIES = [
  'General Physician',
  'Cardiologist',
  'Dermatologist',
  'Orthopedic Surgeon',
  'Pediatrician',
  'Neurologist',
];

export const DoctorFilterBar: React.FC<DoctorFilterBarProps> = ({
  selectedType,
  onSelectType,
  selectedSpecialty = null,
  onSelectSpecialty,
  availableSpecialties = DEFAULT_SPECIALTIES,
}) => {
  return (
    <View>
      {/* Row 1: Consultation mode chips */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.row}
      >
        {CONSULTATION_TYPES.map((filter) => {
          const isSelected = selectedType === filter.value;
          return (
            <TouchableOpacity
              key={`type-${filter.value}`}
              onPress={() => onSelectType(filter.value)}
              style={[styles.chip, isSelected && styles.chipSelected]}
              activeOpacity={0.7}
            >
              <Text style={[styles.chipText, isSelected && styles.chipTextSelected]}>
                {filter.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Row 2: Specialty chips */}
      {onSelectSpecialty && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.row}
        >
          <TouchableOpacity
            onPress={() => onSelectSpecialty(null)}
            style={[styles.chip, styles.chipSpecialty, !selectedSpecialty && styles.chipSpecialtySelected]}
            activeOpacity={0.7}
          >
            <Text style={[styles.chipText, !selectedSpecialty && styles.chipTextSelected]}>
              All Specialties
            </Text>
          </TouchableOpacity>

          {availableSpecialties.map((spec) => {
            const isSelected = selectedSpecialty?.toLowerCase() === spec.toLowerCase();
            return (
              <TouchableOpacity
                key={`spec-${spec}`}
                onPress={() => onSelectSpecialty(isSelected ? null : spec)}
                style={[styles.chip, styles.chipSpecialty, isSelected && styles.chipSpecialtySelected]}
                activeOpacity={0.7}
              >
                <Text style={[styles.chipText, isSelected && styles.chipTextSelected]}>
                  {spec}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  row: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.xs,
    flexDirection: 'row',
    alignItems: 'center',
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
  chipSpecialty: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
  },
  chipSpecialtySelected: {
    backgroundColor: colors.primaryLight,
    borderColor: colors.primary,
  },
  chipText: {
    ...typography.caption,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  chipTextSelected: {
    color: colors.primary,
  },
});
