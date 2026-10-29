import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Card, Divider } from '@/components/common';
import { Doctor } from '@/features/doctors/mocks/doctors.mock';
import { ConsultationMode } from '@/types/appointment.types';
import { colors, typography, spacing } from '@/theme';

export interface AppointmentSummaryProps {
  doctor: Doctor;
  selectedDate: string;
  selectedTime: string;
  patientName: string;
  mode: ConsultationMode;
  fee: number;
}

export const AppointmentSummary: React.FC<AppointmentSummaryProps> = ({
  doctor,
  selectedDate,
  selectedTime,
  patientName,
  mode,
  fee,
}) => {
  const platformFee = 20;
  const totalAmount = fee + platformFee;

  return (
    <Card style={styles.card} variant="elevated">
      <Text style={styles.headerTitle}>Booking Confirmation Summary</Text>

      <View style={styles.row}>
        <Text style={styles.label}>Doctor</Text>
        <Text style={styles.value}>{doctor.name}</Text>
      </View>
      <View style={styles.row}>
        <Text style={styles.label}>Specialty</Text>
        <Text style={styles.value}>{doctor.specialty}</Text>
      </View>
      <View style={styles.row}>
        <Text style={styles.label}>Patient</Text>
        <Text style={styles.value}>{patientName}</Text>
      </View>
      <View style={styles.row}>
        <Text style={styles.label}>Date & Time</Text>
        <Text style={styles.value}>{selectedDate} • {selectedTime}</Text>
      </View>
      <View style={styles.row}>
        <Text style={styles.label}>Consultation Mode</Text>
        <Text style={styles.value}>{mode === 'IN_PERSON' ? 'In-Clinic Visit' : 'Teleconsult (Video)'}</Text>
      </View>

      <Divider marginVertical="md" />

      <View style={styles.row}>
        <Text style={styles.label}>Consultation Fee</Text>
        <Text style={styles.value}>₹{fee}</Text>
      </View>
      <View style={styles.row}>
        <Text style={styles.label}>Service / Token Fee</Text>
        <Text style={styles.value}>₹{platformFee}</Text>
      </View>

      <Divider marginVertical="md" />

      <View style={styles.row}>
        <Text style={styles.totalLabel}>Total Payable Amount</Text>
        <Text style={styles.totalValue}>₹{totalAmount}</Text>
      </View>
    </Card>
  );
};

const styles = StyleSheet.create({
  card: {
    padding: spacing.lg,
    marginBottom: spacing.lg,
  },
  headerTitle: {
    ...typography.h4,
    color: colors.text,
    marginBottom: spacing.md,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: spacing.xxs,
  },
  label: {
    ...typography.bodySmall,
    color: colors.textSecondary,
  },
  value: {
    ...typography.bodySmall,
    fontWeight: '600',
    color: colors.text,
  },
  totalLabel: {
    ...typography.h4,
    color: colors.text,
  },
  totalValue: {
    ...typography.h3,
    color: colors.primary,
  },
});
