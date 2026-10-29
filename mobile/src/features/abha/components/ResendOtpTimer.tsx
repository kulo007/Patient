import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { colors, typography, spacing } from '@/theme';

export interface ResendOtpTimerProps {
  secondsLeft: number;
  canResend: boolean;
  attemptsLeft: number;
  onResend: () => void;
  loading?: boolean;
}

export const ResendOtpTimer: React.FC<ResendOtpTimerProps> = ({
  secondsLeft,
  canResend,
  attemptsLeft,
  onResend,
  loading = false,
}) => {
  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  if (attemptsLeft <= 0) {
    return (
      <View style={styles.container}>
        <Text style={styles.exhaustedText}>
          Maximum resend attempts reached. Please try again later.
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {secondsLeft > 0 ? (
        <Text style={styles.timerText}>
          Resend OTP in <Text style={styles.timerBold}>{formatTime(secondsLeft)}</Text>
        </Text>
      ) : (
        <TouchableOpacity
          onPress={onResend}
          disabled={!canResend || loading}
          activeOpacity={0.7}
        >
          <Text style={[styles.resendBtn, loading && styles.disabled]}>
            {loading ? 'Resending...' : 'Resend OTP'}
          </Text>
        </TouchableOpacity>
      )}
      <Text style={styles.attemptsText}>({attemptsLeft} attempts remaining)</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    marginVertical: spacing.md,
  },
  timerText: {
    ...typography.bodySmall,
    color: colors.textMuted,
  },
  timerBold: {
    fontWeight: '700',
    color: colors.primary,
  },
  resendBtn: {
    ...typography.bodyMedium,
    color: colors.primary,
    fontWeight: '700',
    textDecorationLine: 'underline',
  },
  disabled: {
    color: colors.textMuted,
  },
  attemptsText: {
    ...typography.caption,
    color: colors.textMuted,
    marginTop: 4,
  },
  exhaustedText: {
    ...typography.bodySmall,
    color: colors.error,
    textAlign: 'center',
  },
});
