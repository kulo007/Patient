import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BookingPatient } from '@/api/appointment.api';
import { colors, typography, spacing, radius } from '@/theme';

export interface PatientSelectorProps {
  patients: BookingPatient[];
  selectedPatientId: string;
  onSelectPatient: (id: string) => void;
}

export const PatientSelector: React.FC<PatientSelectorProps> = ({
  patients,
  selectedPatientId,
  onSelectPatient,
}) => {
  return (
    <View style={styles.container}>
      <Text style={styles.sectionTitle}>Appointment For</Text>
      <View style={styles.list}>
        {patients.map((p) => {
          const isSelected = selectedPatientId === p.id;
          return (
            <TouchableOpacity
              key={p.id}
              onPress={() => onSelectPatient(p.id)}
              style={[styles.patientCard, isSelected && styles.selectedCard]}
              activeOpacity={0.7}
            >
              <View style={styles.radio}>
                {isSelected ? (
                  <Ionicons name="checkmark-circle" size={20} color={colors.primary} />
                ) : (
                  <View style={styles.unselectedRadio} />
                )}
              </View>
              <View style={styles.info}>
                <Text style={[styles.name, isSelected && styles.selectedName]}>{p.name}</Text>
                <Text style={styles.relation}>{p.relation}</Text>
              </View>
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
  list: {
    gap: spacing.xs,
  },
  patientCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  selectedCard: {
    borderColor: colors.primary,
    backgroundColor: colors.primaryLight,
  },
  radio: {
    marginRight: spacing.md,
  },
  unselectedRadio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: colors.textMuted,
  },
  info: {
    flex: 1,
  },
  name: {
    ...typography.bodyMedium,
    fontWeight: '600',
    color: colors.text,
  },
  selectedName: {
    color: colors.primary,
  },
  relation: {
    ...typography.caption,
    color: colors.textSecondary,
  },
});
