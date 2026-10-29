import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ScreenContainer, BackHeader, Card, StatusBadge, PrimaryButton } from '@/components/common';
import { colors, typography, spacing } from '@/theme';

export default function EmergencyStatusScreen() {
  const { ticketId } = useLocalSearchParams<{ ticketId: string }>();
  const router = useRouter();

  return (
    <ScreenContainer padding="none">
      <BackHeader title="Live SOS Tracking" onBackPress={() => router.back()} />
      <View style={styles.content}>
        <Card style={styles.card}>
          <StatusBadge label="Dispatched • ETA 7 Mins" variant="warning" />
          <Text style={styles.ticketTitle}>Ticket #{ticketId || 'sos-99'}</Text>
          <Text style={styles.info}>
            Ambulance Unit #42 is en route to your registered location.
          </Text>
          <PrimaryButton title="Call Ambulance Unit" onPress={() => {}} style={styles.marginTop} />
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
    padding: spacing.xl,
    alignItems: 'center',
  },
  ticketTitle: {
    ...typography.h2,
    color: colors.text,
    marginVertical: spacing.md,
  },
  info: {
    ...typography.bodyMedium,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: spacing.lg,
  },
  marginTop: {
    width: '100%',
  },
});
