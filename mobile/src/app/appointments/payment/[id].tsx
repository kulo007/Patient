import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ScreenContainer, BackHeader, Card, PrimaryButton } from '@/components/common';
import { colors, typography, spacing } from '@/theme';

export default function AppointmentPaymentScreen() {
  const params = useLocalSearchParams<{ id?: string; appointmentId?: string }>();
  const router = useRouter();

  const appointmentIdParam = params.id || params.appointmentId || '14';

  return (
    <ScreenContainer padding="none">
      <BackHeader title="Payment Checkout" onBackPress={() => router.back()} />
      <View style={styles.content}>
        <Card style={styles.card}>
          <Text style={styles.title}>Consultation Fee Summary</Text>
          <View style={styles.row}>
            <Text style={styles.label}>Consultation</Text>
            <Text style={styles.amount}>$50.00</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Platform Fee</Text>
            <Text style={styles.amount}>$2.00</Text>
          </View>
          <View style={[styles.row, styles.totalRow]}>
            <Text style={styles.totalLabel}>Total Payable</Text>
            <Text style={styles.totalAmount}>$52.00</Text>
          </View>
          <PrimaryButton
            title="Pay Now & Confirm Token"
            onPress={() => router.push(`/appointments/boarding-pass/${appointmentIdParam}` as any)}
            style={styles.marginTop}
          />
        </Card>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    padding: spacing.lg,
  },
  card: {
    padding: spacing.lg,
  },
  title: {
    ...typography.h3,
    color: colors.text,
    marginBottom: spacing.md,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: spacing.xs,
  },
  label: {
    ...typography.bodyMedium,
    color: colors.textSecondary,
  },
  amount: {
    ...typography.bodyMedium,
    color: colors.text,
    fontWeight: '600',
  },
  totalRow: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
    marginTop: spacing.md,
    paddingTop: spacing.md,
  },
  totalLabel: {
    ...typography.h4,
    color: colors.text,
  },
  totalAmount: {
    ...typography.h3,
    color: colors.primary,
  },
  marginTop: {
    marginTop: spacing.xl,
  },
});
