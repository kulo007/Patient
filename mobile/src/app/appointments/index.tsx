import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { ScreenContainer, BackHeader, PrimaryButton, SecondaryButton, Card } from '@/components/common';
import { colors, typography, spacing } from '@/theme';

export default function AppointmentsIndexScreen() {
  const router = useRouter();

  return (
    <ScreenContainer padding="none">
      <BackHeader title="My Appointments" onBackPress={() => router.back()} />
      <View style={styles.content}>
        <Card style={styles.card}>
          <Text style={styles.title}>Appointment Details</Text>
          <Text style={styles.subtitle}>Select an action for testing navigation:</Text>
          <View style={styles.buttonGroup}>
            <PrimaryButton
              title="View Queue Token (#14)"
              onPress={() => router.push('/appointments/queue/14' as any)}
            />
            <SecondaryButton
              title="Open Digital Boarding Pass"
              onPress={() => router.push('/appointments/boarding-pass/14' as any)}
              style={styles.marginTop}
            />
            <SecondaryButton
              title="Proceed to Payment"
              onPress={() => router.push('/appointments/payment/14' as any)}
              style={styles.marginTop}
            />
          </View>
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
  },
  subtitle: {
    ...typography.bodyMedium,
    color: colors.textSecondary,
    marginVertical: spacing.md,
  },
  buttonGroup: {
    marginTop: spacing.sm,
  },
  marginTop: {
    marginTop: spacing.md,
  },
});
