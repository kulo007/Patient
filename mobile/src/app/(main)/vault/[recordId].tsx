import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { ScreenContainer, BackHeader } from '@/components/common';
import { colors, typography, spacing } from '@/theme';

/** SCREEN: Health Record — Phase 10 */
export default function HealthRecordScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ recordId: string }>();
  return (
    <ScreenContainer padding="none">
      <BackHeader title="Health Record" onBackPress={() => router.back()} />
      <View style={styles.container}>
        <Text style={styles.title}>Health Record</Text>
        <Text style={styles.sub}>{params.recordId}</Text>
        <Text style={styles.phase}>Phase 10</Text>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background, padding: spacing.lg },
  title: { ...typography.h3, color: colors.text, textAlign: 'center' },
  sub: { ...typography.caption, color: colors.textSecondary, marginTop: spacing.xs },
  phase: { ...typography.bodySmall, color: colors.textMuted, marginTop: spacing.xs, textAlign: 'center' },
});
