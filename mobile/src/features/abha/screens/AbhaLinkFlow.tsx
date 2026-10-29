import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  BackHeader,
  AppInput,
  PrimaryButton,
  Card,
  OTPInput,
} from '@/components/common';
import { colors, typography, spacing, radius } from '@/theme';
import { AbhaStepProgress } from '../components/AbhaStepProgress';
import { ConsentCheckbox } from '../components/ConsentCheckbox';
import { ResendOtpTimer } from '../components/ResendOtpTimer';
import { useOtpTimer } from '../hooks/useOtpTimer';
import { formatAbhaNumberInput } from '../validation/abhaValidation';
import { AbhaOtpMethod } from '../types';

export interface AbhaLinkFlowProps {
  step: 1 | 2;
  identifier: string;
  onIdentifierChange: (text: string) => void;
  method: AbhaOtpMethod;
  onMethodChange: (method: AbhaOtpMethod) => void;
  otp: string;
  onOtpChange: (otp: string) => void;
  consent: boolean;
  onConsentChange: (checked: boolean) => void;
  maskedTarget: string | null;
  loading: boolean;
  errors: Record<string, string>;
  onBack: () => void;
  onSubmitStep1: () => Promise<boolean>;
  onSubmitStep2: () => Promise<boolean>;
}

export const AbhaLinkFlow: React.FC<AbhaLinkFlowProps> = ({
  step,
  identifier,
  onIdentifierChange,
  method,
  onMethodChange,
  otp,
  onOtpChange,
  consent,
  onConsentChange,
  maskedTarget,
  loading,
  errors,
  onBack,
  onSubmitStep1,
  onSubmitStep2,
}) => {
  const otpTimer = useOtpTimer({
    initialSeconds: 30,
    maxAttempts: 3,
  });

  const handleResend = async () => {
    const success = await onSubmitStep1();
    if (success) {
      otpTimer.resend();
    }
  };

  const handleIdentifierText = (val: string) => {
    // If user starts typing numeric, format with dashes as XX-XXXX-XXXX-XXXX
    if (/^[\d-]+$/.test(val)) {
      onIdentifierChange(formatAbhaNumberInput(val));
    } else {
      onIdentifierChange(val);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={styles.flex}
    >
      <BackHeader
        title="Link ABHA"
        onBackPress={onBack}
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <AbhaStepProgress
          currentStep={step}
          totalSteps={2}
          stepTitle={step === 1 ? 'Enter Details' : 'Verify OTP'}
        />

        {errors.general ? (
          <View style={styles.errorBanner}>
            <Ionicons name="alert-circle" size={20} color={colors.error} />
            <Text style={styles.errorBannerText}>{errors.general}</Text>
          </View>
        ) : null}

        {step === 1 ? (
          <View style={styles.stepContainer}>
            <Text style={styles.heading}>Enter your ABHA details</Text>
            <Text style={styles.subheading}>
              Provide your 14-digit ABHA Number or ABHA Address (e.g. yourname@abdm) to receive an OTP.
            </Text>

            <AppInput
              label="ABHA Number or ABHA Address *"
              placeholder="e.g. 14-2355-4390-8711 or name@abdm"
              value={identifier}
              onChangeText={handleIdentifierText}
              error={errors.linkIdentifier}
              autoCapitalize="none"
              autoCorrect={false}
              leftIcon={<Ionicons name="card-outline" size={20} color={colors.textSecondary} />}
            />

            <Text style={styles.methodLabel}>Send OTP via *</Text>
            <View style={styles.methodRow}>
              <TouchableOpacity
                style={[
                  styles.methodCard,
                  method === 'AADHAAR' && styles.methodCardActive,
                ]}
                onPress={() => onMethodChange('AADHAAR')}
                activeOpacity={0.7}
              >
                <Ionicons
                  name="finger-print-outline"
                  size={22}
                  color={method === 'AADHAAR' ? colors.primary : colors.textMuted}
                />
                <Text
                  style={[
                    styles.methodTitle,
                    method === 'AADHAAR' && styles.methodTitleActive,
                  ]}
                >
                  Aadhaar Mobile
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.methodCard,
                  method === 'MOBILE' && styles.methodCardActive,
                ]}
                onPress={() => onMethodChange('MOBILE')}
                activeOpacity={0.7}
              >
                <Ionicons
                  name="phone-portrait-outline"
                  size={22}
                  color={method === 'MOBILE' ? colors.primary : colors.textMuted}
                />
                <Text
                  style={[
                    styles.methodTitle,
                    method === 'MOBILE' && styles.methodTitleActive,
                  ]}
                >
                  ABHA Mobile
                </Text>
              </TouchableOpacity>
            </View>

            <View style={styles.footerSpacing}>
              <PrimaryButton
                title="Generate OTP"
                onPress={onSubmitStep1}
                loading={loading}
                disabled={!identifier.trim() || loading}
              />
            </View>
          </View>
        ) : (
          <View style={styles.stepContainer}>
            <Text style={styles.heading}>Enter 6-digit OTP</Text>
            <Text style={styles.subheading}>
              We sent a verification code to {maskedTarget || 'your registered mobile number'}.
            </Text>

            <OTPInput
              length={6}
              value={otp}
              onChangeText={onOtpChange}
              error={Boolean(errors.linkOtp)}
            />
            {errors.linkOtp ? (
              <Text style={styles.fieldError}>{errors.linkOtp}</Text>
            ) : null}

            <ResendOtpTimer
              secondsLeft={otpTimer.secondsLeft}
              canResend={otpTimer.canResend}
              attemptsLeft={otpTimer.attemptsLeft}
              onResend={handleResend}
              loading={loading}
            />

            <ConsentCheckbox
              checked={consent}
              onToggle={onConsentChange}
              label="I allow this application to access my ABHA profile and synchronize my Ayushman Bharat Health Account."
              error={errors.linkConsent}
            />

            <View style={styles.footerSpacing}>
              <PrimaryButton
                title="Link ABHA"
                onPress={onSubmitStep2}
                loading={loading}
                disabled={otp.length < 6 || !consent || loading}
              />
            </View>
          </View>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.lg,
    paddingBottom: spacing['4xl'],
  },
  stepContainer: {
    marginTop: spacing.sm,
  },
  heading: {
    ...typography.h3,
    color: colors.text,
    marginBottom: spacing.xs,
  },
  subheading: {
    ...typography.bodyMedium,
    color: colors.textSecondary,
    marginBottom: spacing.lg,
    lineHeight: 22,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.errorBackground,
    padding: spacing.md,
    borderRadius: radius.md,
    marginBottom: spacing.md,
  },
  errorBannerText: {
    ...typography.bodySmall,
    color: colors.error,
    flex: 1,
  },
  fieldError: {
    ...typography.caption,
    color: colors.error,
    textAlign: 'center',
    marginTop: -spacing.sm,
    marginBottom: spacing.sm,
  },
  methodLabel: {
    ...typography.bodyMedium,
    fontWeight: '600',
    color: colors.text,
    marginTop: spacing.md,
    marginBottom: spacing.sm,
  },
  methodRow: {
    flexDirection: 'row',
    gap: spacing.md,
    marginBottom: spacing.xl,
  },
  methodCard: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  methodCardActive: {
    borderColor: colors.primary,
    backgroundColor: colors.primaryLight,
  },
  methodTitle: {
    ...typography.bodySmall,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  methodTitleActive: {
    color: colors.primary,
    fontWeight: '700',
  },
  footerSpacing: {
    marginTop: spacing.xl,
  },
});
