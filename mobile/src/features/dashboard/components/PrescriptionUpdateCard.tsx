import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Card, StatusBadge, SecondaryButton } from '@/components/common';
import { PrescriptionUpdate } from '../mocks/dashboard.mock';
import { colors, typography, spacing, radius } from '@/theme';

export interface PrescriptionUpdateCardProps {
  prescription: PrescriptionUpdate;
  onPressView: () => void;
}

export const PrescriptionUpdateCard: React.FC<PrescriptionUpdateCardProps> = ({
  prescription,
  onPressView,
}) => {
  return (
    <Card style={styles.card} variant="elevated">
      <View style={styles.topRow}>
        <View style={styles.iconCircle}>
          <Ionicons name="document-text-outline" size={22} color={colors.primary} />
        </View>
        <StatusBadge label="Prescription Ready" variant="success" />
      </View>

      <Text style={styles.doctorName}>{prescription.doctorName}</Text>
      <Text style={styles.details}>
        Issued on {prescription.date} • {prescription.medicineCount} Prescribed Medicines
      </Text>

      <SecondaryButton
        title="View Digital Rx & Refill"
        onPress={onPressView}
        style={styles.button}
      />
    </Card>
  );
};

const styles = StyleSheet.create({
  card: {
    padding: spacing.lg,
    marginHorizontal: spacing.lg,
    marginTop: spacing.md,
    marginBottom: spacing['2xl'],
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  iconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  doctorName: {
    ...typography.h4,
    color: colors.text,
    marginTop: spacing.xs,
  },
  details: {
    ...typography.bodySmall,
    color: colors.textSecondary,
    marginVertical: spacing.xs,
  },
  button: {
    marginTop: spacing.sm,
  },
});
