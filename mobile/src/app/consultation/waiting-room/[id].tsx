import React from 'react';
import { View, ScrollView, StyleSheet } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  ScreenContainer,
  BackHeader,
  PrimaryButton,
  SecondaryButton,
  LoadingState,
  ErrorState,
  QueueWaitingSkeleton,
} from '@/components/common';
import { DoctorWaitingCard } from '@/features/consultation/components/DoctorWaitingCard';
import { PreCallDiagnosticsCard } from '@/features/consultation/components/PreCallDiagnosticsCard';
import { useWaitingRoom } from '@/features/consultation/hooks/useWaitingRoom';
import { spacing } from '@/theme';

export default function WaitingRoomScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { session, isLoading, error, runDiagnosticsCheck } = useWaitingRoom(id || '14');

  const handleJoinCall = () => {
    if (!session) return;
    router.push(`/consultation/room/${session.sessionId}` as any);
  };

  return (
    <ScreenContainer padding="none">
      <BackHeader title="Virtual Waiting Room" onBackPress={() => router.back()} />

      {isLoading ? (
        <QueueWaitingSkeleton />
      ) : error ? (
        <ErrorState message={error} />
      ) : session ? (
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          <DoctorWaitingCard session={session} />
          <PreCallDiagnosticsCard diagnostics={session.diagnostics} onRecheck={runDiagnosticsCheck} />

          <View style={styles.actionSection}>
            <PrimaryButton
              title="Join Teleconsultation Now"
              onPress={handleJoinCall}
              disabled={session.status !== 'DOCTOR_READY'}
            />
            <SecondaryButton
              title="Reschedule Consultation"
              onPress={() => router.push('/doctors' as any)}
              style={styles.marginTop}
            />
          </View>
        </ScrollView>
      ) : null}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    padding: spacing.lg,
    paddingBottom: spacing['4xl'],
  },
  actionSection: {
    marginTop: spacing.sm,
  },
  marginTop: {
    marginTop: spacing.md,
  },
});
