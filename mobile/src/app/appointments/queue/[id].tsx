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
import { TokenStatusDisplay } from '@/features/queue/components/TokenStatusDisplay';
import { DelayNoticeBanner } from '@/features/queue/components/DelayNoticeBanner';
import { QueueTimeline } from '@/features/queue/components/QueueTimeline';
import { useLiveQueue } from '@/features/queue/hooks/useLiveQueue';
import { spacing } from '@/theme';

export default function QueueTokenScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { snapshot, isLoading, error, refresh, acknowledgeDelay } = useLiveQueue(id || '14');

  return (
    <ScreenContainer padding="none">
      <BackHeader title="Live OP Queue Status" onBackPress={() => router.back()} />

      {isLoading ? (
        <QueueWaitingSkeleton />
      ) : error ? (
        <ErrorState message={error} onRetry={refresh} retryText="Reconnect Live Stream" />
      ) : snapshot ? (
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          <TokenStatusDisplay snapshot={snapshot} />

          {snapshot.delayMinutes ? (
            <DelayNoticeBanner
              delayMinutes={snapshot.delayMinutes}
              onAcknowledge={acknowledgeDelay}
              acknowledged={snapshot.acknowledged}
            />
          ) : null}

          <QueueTimeline timeline={snapshot.timeline} />

          <View style={styles.actionGroup}>
            <PrimaryButton
              title="Digital Boarding Pass (QR)"
              onPress={() => router.push(`/appointments/boarding-pass/${snapshot.myTokenNumber}` as any)}
            />
            <SecondaryButton
              title="Enter Teleconsult Waiting Room"
              onPress={() => router.push(`/consultation/waiting-room/${snapshot.myTokenNumber}` as any)}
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
  actionGroup: {
    marginTop: spacing.md,
  },
  marginTop: {
    marginTop: spacing.md,
  },
});
