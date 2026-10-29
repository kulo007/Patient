import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { ScreenContainer, BackHeader } from '@/components/common';
import { colors, typography, spacing } from '@/theme';

/** SCREEN: Family Member — Phase 11 */
export default function FamilyMemberScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ memberId: string }>();
  return (
    <ScreenContainer padding="none">
      <BackHeader title="Family Member" onBackPress={() => router.back()} />
      <View style={styles.container}>
        <Text style={styles.title}>Family Member</Text>
        <Text style={styles.sub}>{params.memberId}</Text>
        <Text style={styles.phase}>Phase 11</Text>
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
