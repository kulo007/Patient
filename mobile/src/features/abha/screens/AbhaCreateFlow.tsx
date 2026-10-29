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
  OTPInput,
} from '@/components/common';
import { colors, typography, spacing, radius } from '@/theme';
import { AbhaStepProgress } from '../components/AbhaStepProgress';
import { ConsentCheckbox } from '../components/ConsentCheckbox';
import { ResendOtpTimer } from '../components/ResendOtpTimer';
import { useOtpTimer } from '../hooks/useOtpTimer';
import { formatAadhaarInput } from '../validation/abhaValidation';
import { CreateStep } from '../types';

export interface AbhaCreateFlowProps {
  step: CreateStep;
  aadhaar: string;
  onAadhaarChange: (val: string) => void;
  consent: boolean;
  onConsentChange: (checked: boolean) => void;
  otp: string;
  onOtpChange: (val: string) => void;
  mobile: string;
  onMobileChange: (val: string) => void;
  email: string;
  onEmailChange: (val: string) => void;
  address: string;
  onAddressChange: (val: string) => void;
  addressSuggestions: string[];
  maskedTarget: string | null;
  loading: boolean;
  errors: Record<string, string>;
  onBack: () => void;
  onSubmitStep1: () => Promise<boolean>;
  onSubmitStep2: () => Promise<boolean>;
  onSubmitStep3: () => Promise<boolean>;
  onSubmitStep4: () => Promise<boolean>;
}

export const AbhaCreateFlow: React.FC<AbhaCreateFlowProps> = ({
  step,
  aadhaar,
  onAadhaarChange,
  consent,
  onConsentChange,
  otp,
  onOtpChange,
  mobile,
  onMobileChange,
  email,
  onEmailChange,
  address,
  onAddressChange,
  addressSuggestions,
  maskedTarget,
  loading,
  errors,
  onBack,
  onSubmitStep1,
  onSubmitStep2,
  onSubmitStep3,
  onSubmitStep4,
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

  const stepTitles: Record<CreateStep, string> = {
    1: 'Aadhaar Details',
    2: 'Verify OTP',
    3: 'Communication',
    4: 'Choose Address',
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={styles.flex}
    >
      <BackHeader title="Create ABHA" onBackPress={onBack} />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <AbhaStepProgress
          currentStep={step}
          totalSteps={4}
          stepTitle={stepTitles[step]}
        />

        {errors.general ? (
          <View style={styles.errorBanner}>
            <Ionicons name="alert-circle" size={20} color={colors.error} />
            <Text style={styles.errorBannerText}>{errors.general}</Text>
          </View>
        ) : null}

        {/* ─── STEP 1: AADHAAR ─── */}
        {step === 1 && (
          <View style={styles.stepContainer}>
            <Text style={styles.heading}>Enter your Aadhaar number</Text>
            <Text style={styles.subheading}>
              An OTP will be sent to the mobile number registered with your UIDAI Aadhaar account.
            </Text>

            <AppInput
              label="Aadhaar Number *"
              placeholder="e.g. 1234 5678 9012"
              value={aadhaar}
              onChangeText={(text) => onAadhaarChange(formatAadhaarInput(text))}
              keyboardType="numeric"
              maxLength={14} // 12 digits + 2 spaces
              error={errors.createAadhaar}
              leftIcon={<Ionicons name="finger-print-outline" size={20} color={colors.textSecondary} />}
            />

            <ConsentCheckbox
              checked={consent}
              onToggle={onConsentChange}
              label="I agree to share my Aadhaar number and demographic data with the National Health Authority (NHA) to create my ABHA account."
              error={errors.createConsent}
            />

            <View style={styles.footerSpacing}>
              <PrimaryButton
                title="Generate OTP"
                onPress={onSubmitStep1}
                loading={loading}
                disabled={aadhaar.replace(/\s/g, '').length < 12 || !consent || loading}
              />
            </View>
          </View>
        )}

        {/* ─── STEP 2: VERIFY OTP ─── */}
        {step === 2 && (
          <View style={styles.stepContainer}>
            <Text style={styles.heading}>Verify Aadhaar OTP</Text>
            <Text style={styles.subheading}>
              Enter the 6-digit OTP sent to {maskedTarget || 'your Aadhaar-linked mobile'}.
            </Text>

            <OTPInput
              length={6}
              value={otp}
              onChangeText={onOtpChange}
              error={Boolean(errors.createOtp)}
            />
            {errors.createOtp ? (
              <Text style={styles.fieldError}>{errors.createOtp}</Text>
            ) : null}

            <ResendOtpTimer
              secondsLeft={otpTimer.secondsLeft}
              canResend={otpTimer.canResend}
              attemptsLeft={otpTimer.attemptsLeft}
              onResend={handleResend}
              loading={loading}
            />

            <View style={styles.footerSpacing}>
              <PrimaryButton
                title="Verify OTP"
                onPress={onSubmitStep2}
                loading={loading}
                disabled={otp.length < 6 || loading}
              />
            </View>
          </View>
        )}

        {/* ─── STEP 3: MOBILE & EMAIL ─── */}
        {step === 3 && (
          <View style={styles.stepContainer}>
            <Text style={styles.heading}>Communication details</Text>
            <Text style={styles.subheading}>
              Enter your active mobile number to receive health records and appointment updates.
            </Text>

            <AppInput
              label="Mobile Number *"
              placeholder="e.g. 9876543210"
              value={mobile}
              onChangeText={onMobileChange}
              keyboardType="phone-pad"
              maxLength={10}
              error={errors.createMobile}
              leftIcon={<Ionicons name="call-outline" size={20} color={colors.textSecondary} />}
            />

            <AppInput
              label="Email Address (Optional)"
              placeholder="e.g. user@example.com"
              value={email}
              onChangeText={onEmailChange}
              keyboardType="email-address"
              autoCapitalize="none"
              error={errors.createEmail}
              leftIcon={<Ionicons name="mail-outline" size={20} color={colors.textSecondary} />}
            />

            <View style={styles.footerSpacing}>
              <PrimaryButton
                title="Continue"
                onPress={onSubmitStep3}
                loading={loading}
                disabled={mobile.length < 10 || loading}
              />
            </View>
          </View>
        )}

        {/* ─── STEP 4: CHOOSE ABHA ADDRESS ─── */}
        {step === 4 && (
          <View style={styles.stepContainer}>
            <Text style={styles.heading}>Choose your ABHA address</Text>
            <Text style={styles.subheading}>
              Your ABHA address is your unique username for sharing and receiving medical reports digitally.
            </Text>

            <AppInput
              label="ABHA Address *"
              placeholder="e.g. rohit.sharma"
              value={address.replace(/@abdm$/i, '')}
              onChangeText={onAddressChange}
              autoCapitalize="none"
              autoCorrect={false}
              error={errors.createAddress}
              rightIcon={<Text style={styles.domainSuffix}>@abdm</Text>}
            />

            {addressSuggestions.length > 0 ? (
              <View style={styles.suggestionsContainer}>
                <Text style={styles.suggestionsTitle}>Suggestions from ABDM:</Text>
                <View style={styles.chipRow}>
                  {addressSuggestions.map((sugg) => (
                    <TouchableOpacity
                      key={sugg}
                      style={[
                        styles.chip,
                        address.toLowerCase() === sugg.toLowerCase() && styles.chipActive,
                      ]}
                      onPress={() => onAddressChange(sugg.replace(/@abdm$/i, ''))}
                      activeOpacity={0.7}
                    >
                      <Text
                        style={[
                          styles.chipText,
                          address.toLowerCase() === sugg.toLowerCase() && styles.chipTextActive,
                        ]}
                      >
                        {sugg}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            ) : null}

            <View style={styles.footerSpacing}>
              <PrimaryButton
                title="Create & Link ABHA"
                onPress={onSubmitStep4}
                loading={loading}
                disabled={!address.trim() || loading}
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
  domainSuffix: {
    ...typography.bodyMedium,
    fontWeight: '700',
    color: colors.primary,
    marginRight: spacing.sm,
  },
  suggestionsContainer: {
    marginTop: spacing.sm,
  },
  suggestionsTitle: {
    ...typography.caption,
    color: colors.textMuted,
    fontWeight: '600',
    marginBottom: spacing.xs,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  chipActive: {
    borderColor: colors.primary,
    backgroundColor: colors.primaryLight,
  },
  chipText: {
    ...typography.caption,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  chipTextActive: {
    color: colors.primary,
    fontWeight: '700',
  },
  footerSpacing: {
    marginTop: spacing.xl,
  },
});
