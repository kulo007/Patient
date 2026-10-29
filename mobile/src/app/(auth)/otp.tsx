import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import {
  ScreenContainer,
  BackHeader,
  OTPInput,
  PrimaryButton,
  KeyboardAvoidingScreen,
  ErrorState,
} from '@/components/common';
import { AuthHeader } from '@/features/auth/AuthHeader';
import { SecureNotice } from '@/features/auth/SecureNotice';
import { useAuth } from '@/features/auth/useAuth';
import { useAuthStore } from '@/store/auth.store';
import { colors, typography, spacing } from '@/theme';

export default function OTPAuthScreen() {
  const router = useRouter();
  const { phoneNumber, verifyOtp, requestOtp, isLoading, error } = useAuth();
  const { dialCode } = useAuthStore();
  const [otp, setOtp] = useState('');
  const [isResending, setIsResending] = useState(false);
  const [timer, setTimer] = useState(30);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (timer > 0) {
      interval = setInterval(() => {
        setTimer((prev) => prev - 1);
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [timer]);

  const handleVerify = async () => {
    if (otp.length !== 6) return;
    try {
      const { isNewUser } = await verifyOtp(otp);
      if (isNewUser) {
        router.replace('/(auth)/onboarding/profile' as any);
      } else {
        router.replace('/(main)/home' as any);
      }
    } catch {
      // handled via store/hook error state
    }
  };

  const handleResend = async () => {
    if (!phoneNumber || timer > 0) return;
    setIsResending(true);
    try {
      await requestOtp(phoneNumber);
      setTimer(30);
    } catch {
      // handled via store/hook
    } finally {
      setIsResending(false);
    }
  };

  return (
    <ScreenContainer padding="none">
      <BackHeader title="Otp Verify" onBackPress={() => router.back()} />
      <KeyboardAvoidingScreen contentContainerStyle={styles.content}>
        <View style={styles.stepperContainer}>
          <View style={styles.stepActive} />
          <View style={styles.stepActive} />
          <View style={styles.stepInactive} />
        </View>
        <AuthHeader
          title="Verify Code"
          subtitle={`Sent 6-digit verification code to ${(phoneNumber || '9876543210').replace(/^(\+91|\+\d{1,4})/, '').replace(/(\d{2})\d{4,}(\d{2})/, `${dialCode} $1******$2`)}`}
          icon="key-outline"
        />

        <OTPInput
          value={otp}
          onChangeText={(text) => {
            setOtp(text);
          }}
          length={6}
          error={Boolean(error)}
        />

        <PrimaryButton
          title="Verify & Proceed"
          onPress={handleVerify}
          loading={isLoading}
          disabled={otp.length !== 6 || isLoading}
          style={styles.marginTop}
        />

        <View style={styles.resendContainer}>
          <Text style={styles.resendText}>Didn't receive the code? </Text>
          <TouchableOpacity onPress={handleResend} disabled={timer > 0 || isResending}>
            <Text style={[styles.resendAction, (timer > 0 || isResending) && styles.disabledResend]}>
              {isResending ? 'Resending...' : timer > 0 ? `Resend in ${timer}s` : 'Resend OTP'}
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.changeNumberContainer}>
          <Text style={styles.resendText}>Wrong number? </Text>
          <TouchableOpacity onPress={() => router.back()}>
            <Text style={styles.resendAction}>Change number</Text>
          </TouchableOpacity>
        </View>

        <SecureNotice />

        {error ? (
          <ErrorState
            title="Verification Failed"
            message={error}
            onRetry={handleVerify}
            retryText="Try Again"
            style={styles.errorContainer}
          />
        ) : null}
      </KeyboardAvoidingScreen>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: spacing.lg,
  },
  stepperContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: spacing.xl,
    gap: 8,
  },
  stepActive: {
    width: 24,
    height: 4,
    backgroundColor: colors.primary,
    borderRadius: 2,
  },
  stepInactive: {
    width: 24,
    height: 4,
    backgroundColor: colors.border,
    borderRadius: 2,
  },
  helperTextContainer: {
    marginBottom: spacing.md,
  },
  helperText: {
    ...typography.caption,
    color: colors.textSecondary,
    backgroundColor: '#F5F5F5',
    padding: spacing.sm,
    borderRadius: spacing.xs,
    textAlign: 'center',
  },
  codeHighlight: {
    fontWeight: '700',
    color: colors.primary,
  },
  marginTop: {
    marginTop: spacing.md,
  },
  resendContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: spacing.lg,
  },
  changeNumberContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: spacing.md,
  },
  resendText: {
    ...typography.bodySmall,
    color: colors.textSecondary,
  },
  resendAction: {
    ...typography.bodySmall,
    fontWeight: '700',
    color: colors.primary,
  },
  disabledResend: {
    color: colors.textMuted,
  },
  errorContainer: {
    marginTop: spacing.lg,
  },
});

