import React, { useState } from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';
import { useRouter } from 'expo-router';
import {
  ScreenContainer,
  BackHeader,
  PrimaryButton,
  SecondaryButton,
  KeyboardAvoidingScreen,
  ErrorState,
  PhoneInput,
  COUNTRIES,
  validatePhoneNumber,
  type Country,
} from '@/components/common';
import { AuthHeader } from '@/features/auth/AuthHeader';
import { useAuth } from '@/features/auth/useAuth';
import { useAuthStore } from '@/store/auth.store';
import { colors, typography, spacing } from '@/theme';

export default function StepOneAuthScreen() {
  const router = useRouter();
  const { requestOtp, loginWithGoogle, isLoading, error } = useAuth();
  const { setDialCode } = useAuthStore();
  const [phone, setPhone] = useState('');
  const [selectedCountry, setSelectedCountry] = useState<Country>(
    COUNTRIES.find((c) => c.code === 'IN')!
  );
  const [validationError, setValidationError] = useState<string | null>(null);

  const handleSubmit = async () => {
    const phoneError = validatePhoneNumber(phone, selectedCountry);
    if (phoneError) {
      setValidationError(phoneError);
      return;
    }
    setValidationError(null);
    setDialCode(selectedCountry.dialCode, selectedCountry.code);
    const fullPhone = phone.startsWith('+') ? phone : `${selectedCountry.dialCode}${phone.replace(/^0+/, '')}`;

    try {
      await requestOtp(fullPhone);
      router.push('/(auth)/otp' as any);
    } catch {
      // Error handled via hook & store state
    }
  };

  const handleGoogleAuth = async () => {
    try {
      const res = await loginWithGoogle();
      if (res.isNewUser) {
        router.replace('/(auth)/onboarding/profile' as any);
      } else {
        router.replace('/(main)/home' as any);
      }
    } catch {
      // Error handled in hook/store
    }
  };

  const isButtonDisabled = phone.length < selectedCountry.minLength || isLoading;

  return (
    <ScreenContainer padding="none">
      <BackHeader title="Create Account" onBackPress={() => router.back()} />
      <KeyboardAvoidingScreen contentContainerStyle={styles.content}>
        
        {/* Stepper Indicator */}
        <View style={styles.stepperContainer}>
          <View style={styles.stepActive} />
          <View style={styles.stepInactive} />
          <View style={styles.stepInactive} />
        </View>

        <AuthHeader
          title="Create account"
          subtitle="Start with your mobile number — we'll verify it first."
          icon="person-add-outline"
        />

        <PhoneInput
          label="MOBILE NUMBER"
          placeholder="Enter your mobile number"
          required
          value={phone}
          onChangeText={(text) => {
            setPhone(text);
            if (validationError) setValidationError(null);
          }}
          selectedCountry={selectedCountry}
          onCountryChange={(country) => {
            setSelectedCountry(country);
            setPhone('');
            if (validationError) setValidationError(null);
          }}
          error={validationError || (error ? error : undefined)}
        />

        <Text style={styles.helperText}>We'll send a 6-digit OTP to verify this number.</Text>

        <PrimaryButton
          title="Send OTP & Continue"
          onPress={handleSubmit}
          loading={isLoading}
          disabled={isButtonDisabled}
          style={styles.marginTop}
        />

        {/* Divider */}
        <View style={styles.dividerContainer}>
          <View style={styles.dividerLine} />
          <Text style={styles.dividerText}>OR SIGN UP WITH</Text>
          <View style={styles.dividerLine} />
        </View>

        <SecondaryButton
          title="Continue with Google"
          icon={<Image source={{ uri: 'https://developers.google.com/identity/images/g-logo.png' }} style={styles.googleLogo} resizeMode="contain" />}
          onPress={handleGoogleAuth}
          style={styles.socialButton}
          loading={isLoading}
        />

        {/* Footer */}
        <View style={styles.footerContainer}>
          <Text style={styles.footerText}>
            By continuing, you agree to our{' '}
            <Text
              style={styles.linkText}
              onPress={() => router.push('/(auth)/terms' as any)}
            >
              Terms of Service
            </Text>
            {' '}and{' '}
            <Text
              style={styles.linkText}
              onPress={() => router.push('/(auth)/privacy' as any)}
            >
              Privacy Policy
            </Text>
            .
          </Text>
        </View>

        {error && !validationError ? (
          <ErrorState
            title="Authentication Error"
            message={error}
            onRetry={handleSubmit}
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
  helperText: {
    ...typography.caption,
    color: colors.textSecondary,
    marginBottom: spacing.md,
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
  marginTop: {
    marginTop: spacing.md,
  },
  dividerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: spacing.xl,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: colors.border,
  },
  dividerText: {
    marginHorizontal: spacing.md,
    color: colors.textMuted,
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  socialButton: {
    marginBottom: spacing.md,
  },
  googleLogo: {
    width: 20,
    height: 20,
    marginRight: 8,
  },
  footerContainer: {
    marginTop: spacing.lg,
    alignItems: 'center',
    paddingHorizontal: spacing.md,
  },
  footerText: {
    ...typography.caption,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 18,
  },
  linkText: {
    color: colors.primary,
    fontWeight: '500',
  },
  errorContainer: {
    marginTop: spacing.lg,
  },
});


