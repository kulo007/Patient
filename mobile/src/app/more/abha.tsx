import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import {
  ScreenContainer,
  BackHeader,
  Divider,
  StatusBadge,
  ConfirmationModal,
  PopupType,
} from '@/components/common';
import { colors, typography, spacing, radius } from '@/theme';
import {
  useAbhaFlow,
  AbhaEntryScreen,
  AbhaLinkFlow,
  AbhaCreateFlow,
  AbhaCard,
  abhaApi,
  AbhaAccountModel,
} from '@/features/abha';
import { usePatientStore } from '@/store/patient.store';

export default function ABHAHealthIDScreen() {
  const router = useRouter();
  const { profile, updateProfile } = usePatientStore();

  const [initialLoading, setInitialLoading] = useState(true);
  const [existingAccount, setExistingAccount] = useState<AbhaAccountModel | null>(null);

  const abhaFlow = useAbhaFlow();

  // Load existing account on mount
  useEffect(() => {
    let mounted = true;
    async function loadAccount() {
      try {
        const res = await abhaApi.getMe();
        if (mounted && res.linked && res.account) {
          setExistingAccount(res.account);
        }
      } catch {
        // Non-blocking: fallback to unlinked flow
      } finally {
        if (mounted) setInitialLoading(false);
      }
    }
    loadAccount();
    return () => {
      mounted = false;
    };
  }, []);

  const [popupConfig, setPopupConfig] = useState<{
    visible: boolean;
    title: string;
    message: string;
    type?: PopupType;
  }>({
    visible: false,
    title: '',
    message: '',
  });

  const closePopup = () => setPopupConfig((prev) => ({ ...prev, visible: false }));

  const handleUnlink = async () => {
    try {
      await abhaApi.unlinkMe();
      setExistingAccount(null);
      updateProfile({
        abhaLinked: false,
        abhaId: null,
      });
      abhaFlow.resetFlow();
      setPopupConfig({
        visible: true,
        title: 'Success',
        message: 'ABHA account unlinked successfully.',
        type: 'success',
      });
    } catch (err: any) {
      setPopupConfig({
        visible: true,
        title: 'Error',
        message: err.message || 'Failed to unlink ABHA',
        type: 'error',
      });
    }
  };

  const handleSkip = async () => {
    await abhaFlow.skipAbha();
    router.back();
  };

  if (initialLoading) {
    return (
      <ScreenContainer padding="none">
        <BackHeader title="ABHA Health ID" onBackPress={() => router.back()} />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.loadingText}>Loading ABHA profile...</Text>
        </View>
      </ScreenContainer>
    );
  }

  // If already linked or just linked through flow
  const currentAccount = existingAccount || abhaFlow.linkedAccount;

  if (currentAccount && abhaFlow.flow !== 'LINK' && abhaFlow.flow !== 'CREATE') {
    return (
      <ScreenContainer padding="none">
        <BackHeader title="ABHA Health ID" onBackPress={() => router.back()} />
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {abhaFlow.flow === 'SUCCESS' ? (
            <View style={styles.successBanner}>
              <Ionicons name="checkmark-circle" size={22} color={colors.success} />
              <Text style={styles.successText}>
                Your ABHA account has been successfully linked!
              </Text>
            </View>
          ) : null}

          {/* Digital Card */}
          <AbhaCard account={currentAccount} onUnlink={handleUnlink} />

          {/* Linked Details Section */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Verification Status</Text>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Authentication Mode</Text>
              <Text style={styles.detailValue}>
                {currentAccount.linkedVia === 'CREATE' ? 'Aadhaar e-KYC' : 'OTP Verification'}
              </Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>ABDM Status</Text>
              <StatusBadge variant="success" label="Active & Synced" />
            </View>
          </View>

          <Divider style={styles.divider} />

          {/* ABDM Information Note */}
          <View style={styles.infoBox}>
            <Ionicons name="information-circle-outline" size={20} color={colors.primary} />
            <Text style={styles.infoBoxText}>
              Your health data is safe and encrypted. Health records will only be shared with verified doctors and hospitals when you approve digital consent requests.
            </Text>
          </View>
        </ScrollView>

        <ConfirmationModal
          visible={popupConfig.visible}
          type={popupConfig.type}
          title={popupConfig.title}
          message={popupConfig.message}
          onConfirm={closePopup}
          onClose={closePopup}
        />
      </ScreenContainer>
    );
  }

  // ─── Flow Routing ─────────────────────────────────────────────────────────

  if (abhaFlow.flow === 'LINK') {
    return (
      <ScreenContainer padding="none">
        <AbhaLinkFlow
          step={abhaFlow.linkStep}
          identifier={abhaFlow.linkIdentifier}
          onIdentifierChange={abhaFlow.setLinkIdentifier}
          method={abhaFlow.linkMethod}
          onMethodChange={abhaFlow.setLinkMethod}
          otp={abhaFlow.linkOtp}
          onOtpChange={abhaFlow.setLinkOtp}
          consent={abhaFlow.linkConsent}
          onConsentChange={abhaFlow.setLinkConsent}
          maskedTarget={abhaFlow.maskedTarget}
          loading={abhaFlow.loading}
          errors={abhaFlow.errors}
          onBack={abhaFlow.goBack}
          onSubmitStep1={abhaFlow.submitLinkStep1}
          onSubmitStep2={abhaFlow.submitLinkStep2}
        />
      </ScreenContainer>
    );
  }

  if (abhaFlow.flow === 'CREATE') {
    return (
      <ScreenContainer padding="none">
        <AbhaCreateFlow
          step={abhaFlow.createStep}
          aadhaar={abhaFlow.createAadhaar}
          onAadhaarChange={abhaFlow.setCreateAadhaar}
          consent={abhaFlow.createConsent}
          onConsentChange={abhaFlow.setCreateConsent}
          otp={abhaFlow.createOtp}
          onOtpChange={abhaFlow.setCreateOtp}
          mobile={abhaFlow.createMobile}
          onMobileChange={abhaFlow.setCreateMobile}
          email={abhaFlow.createEmail}
          onEmailChange={abhaFlow.setCreateEmail}
          address={abhaFlow.createAddress}
          onAddressChange={abhaFlow.setCreateAddress}
          addressSuggestions={abhaFlow.addressSuggestions}
          maskedTarget={abhaFlow.maskedTarget}
          loading={abhaFlow.loading}
          errors={abhaFlow.errors}
          onBack={abhaFlow.goBack}
          onSubmitStep1={abhaFlow.submitCreateStep1}
          onSubmitStep2={abhaFlow.submitCreateStep2}
          onSubmitStep3={abhaFlow.submitCreateStep3}
          onSubmitStep4={abhaFlow.submitCreateStep4}
        />
      </ScreenContainer>
    );
  }

  // Default: Entry Choice Screen
  return (
    <ScreenContainer padding="none">
      <AbhaEntryScreen
        onSelectLink={abhaFlow.startLinkFlow}
        onSelectCreate={abhaFlow.startCreateFlow}
        onSkip={handleSkip}
        onBack={() => router.back()}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    ...typography.bodyMedium,
    color: colors.textSecondary,
    marginTop: spacing.md,
  },
  scrollContent: {
    padding: spacing.lg,
    paddingBottom: spacing['4xl'],
  },
  successBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.successBackground,
    padding: spacing.md,
    borderRadius: radius.md,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.success,
  },
  successText: {
    ...typography.bodyMedium,
    color: colors.success,
    fontWeight: '600',
    flex: 1,
  },
  section: {
    marginTop: spacing.md,
  },
  sectionTitle: {
    ...typography.caption,
    fontWeight: '700',
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: spacing.sm,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.sm,
  },
  detailLabel: {
    ...typography.bodyMedium,
    color: colors.textSecondary,
  },
  detailValue: {
    ...typography.bodyMedium,
    color: colors.text,
    fontWeight: '600',
  },
  divider: {
    marginVertical: spacing.lg,
  },
  infoBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    backgroundColor: colors.primaryLight,
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  infoBoxText: {
    ...typography.caption,
    color: colors.textSecondary,
    flex: 1,
    lineHeight: 18,
  },
});
