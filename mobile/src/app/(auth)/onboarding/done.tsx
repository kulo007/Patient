import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { ScreenContainer, PrimaryButton, FeatureCard } from '@/components/common';
import { colors, typography, spacing } from '@/theme';

export default function DoneScreen() {
  const router = useRouter();

  return (
    <ScreenContainer padding="md">
      <View style={styles.content}>
        <View style={styles.successIconContainer}>
          <Feather name="check" size={32} color={colors.primary} />
        </View>

        <Text style={styles.title}>You're all set!</Text>
        <Text style={styles.subtitle}>
          Welcome to Patient Portal. Your account is verified and ready.
        </Text>

        <View style={styles.featuresList}>
          <FeatureCard
            icon="calendar"
            title="Book Appointments"
            subtitle="Schedule with top specialists"
          />
          <FeatureCard
            icon="corner-down-right"
            title="Tele-Consultations"
            subtitle="Video consult from anywhere"
          />
          <FeatureCard
            icon="clipboard"
            title="Smart OP Queue"
            subtitle="Real-time wait time updates"
          />
        </View>
      </View>

      <PrimaryButton
        title="Go to Dashboard →"
        onPress={() => router.push('/(main)/home' as any)}
        style={styles.button}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    alignItems: 'center',
    paddingTop: spacing['2xl'],
  },
  successIconContainer: {
    width: 80,
    height: 80,
    borderRadius: 24,
    backgroundColor: '#E8F5E9',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  title: {
    ...typography.h3,
    color: colors.text,
    marginBottom: spacing.xs,
    fontWeight: '700',
  },
  subtitle: {
    ...typography.bodyMedium,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: spacing['2xl'],
    paddingHorizontal: spacing.md,
  },
  featuresList: {
    width: '100%',
    paddingHorizontal: spacing.xs,
  },
  button: {
    marginBottom: spacing.xl,
  },
});

