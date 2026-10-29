import React, { useRef, useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  ScrollView,
  Linking,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import AppStorage from '@/utils/storage';
import { Ionicons, Feather } from '@expo/vector-icons';
import { colors } from '@/theme/colors';
import { LanguageChip } from '@/components/LanguageChip';
import { LanguageSheet } from '@/components/LanguageSheet';
import {
  OnboardingCarousel,
  OnboardingCarouselRef,
} from '@/components/OnboardingCarousel';
import { changeLanguage } from '@/i18n';

export const HAS_SEEN_ONBOARDING_KEY = 'hasSeenOnboarding';

interface OnboardingScreenProps {
  onContinueMobile: () => void;
  onContinueGoogle: () => void;
  isGoogleLoading?: boolean;
}

export const OnboardingScreen: React.FC<OnboardingScreenProps> = ({
  onContinueMobile,
  onContinueGoogle,
  isGoogleLoading = false,
}) => {
  const { t, i18n } = useTranslation();
  const carouselRef = useRef<OnboardingCarouselRef>(null);

  const [hasSeenOnboarding, setHasSeenOnboarding] = useState<boolean | null>(null);
  const [languageSheetVisible, setLanguageSheetVisible] = useState(false);

  // Check whether user has seen onboarding before
  useEffect(() => {
    const checkOnboardingStatus = async () => {
      try {
        const value = await AppStorage.getItem(HAS_SEEN_ONBOARDING_KEY);
        setHasSeenOnboarding(value === 'true');
      } catch (e) {
        console.warn('Error reading hasSeenOnboarding', e);
        setHasSeenOnboarding(false);
      }
    };
    checkOnboardingStatus();
  }, []);

  // When user proceeds to mobile or Google login, mark onboarding as seen
  const handleMobilePress = async () => {
    try {
      await AppStorage.setItem(HAS_SEEN_ONBOARDING_KEY, 'true');
    } catch (e) {
      console.warn('Failed to save hasSeenOnboarding', e);
    }
    onContinueMobile();
  };

  const handleGooglePress = async () => {
    try {
      await AppStorage.setItem(HAS_SEEN_ONBOARDING_KEY, 'true');
    } catch (e) {
      console.warn('Failed to save hasSeenOnboarding', e);
    }
    onContinueGoogle();
  };

  const handleSelectLanguage = (lang: 'en' | 'ta' | 'hi') => {
    changeLanguage(lang);
  };

  const currentLanguage = ((i18n.language === 'ta' || i18n.language === 'hi')
    ? i18n.language
    : 'en') as 'en' | 'ta' | 'hi';

  // Open external or app terms/privacy links
  const openTerms = () => {
    Linking.openURL('https://yourportal.com/terms').catch(() => {});
  };

  const openPrivacy = () => {
    Linking.openURL('https://yourportal.com/privacy').catch(() => {});
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        bounces={false}
      >
        {/* Top row: "Skip" text button on the left, language chip on the right. Minimum touch target 44x44 */}
        <View style={styles.topRow}>
          <TouchableOpacity
            onPress={() => carouselRef.current?.scrollToLastSlide()}
            style={styles.skipButton}
            accessibilityRole="button"
            accessibilityLabel={t('onboarding.skip')}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Text style={styles.skipText}>{t('onboarding.skip')}</Text>
          </TouchableOpacity>

          <LanguageChip
            onPress={() => setLanguageSheetVisible(true)}
            currentLanguage={currentLanguage}
          />
        </View>

        {/* Logo block: Orange lightning-bolt in white rounded square (52px), Patient Portal, Subtitle */}
        <View style={styles.logoBlock}>
          <View style={styles.logoBadge}>
            <Ionicons name="flash" size={28} color={colors.onboarding.accent} />
          </View>
          <Text style={styles.logoTitle} accessibilityRole="header">
            {t('onboarding.patientPortal')}
          </Text>
          <Text style={styles.logoSubtitle}>
            {t('onboarding.subtitle')}
          </Text>
        </View>

        {/* Middle Carousel: Permanent */}
        <View style={styles.carouselContainer}>
          <OnboardingCarousel ref={carouselRef} />
        </View>

        {/* Bottom block: Login buttons, HIPAA pill, Terms & Privacy */}
        <View style={styles.bottomBlock}>
          {/* Primary button: Continue with Mobile */}
          <TouchableOpacity
            style={styles.mobileButton}
            onPress={handleMobilePress}
            activeOpacity={0.85}
            accessibilityRole="button"
            accessibilityLabel={t('onboarding.continueWithMobile')}
          >
            <Feather
              name="phone-call"
              size={18}
              color="#FFFFFF"
              style={styles.buttonIcon}
            />
            <Text style={styles.mobileButtonText}>
              {t('onboarding.continueWithMobile')}
            </Text>
          </TouchableOpacity>

          {/* Secondary button: Continue with Google */}
          <TouchableOpacity
            style={styles.googleButton}
            onPress={handleGooglePress}
            activeOpacity={0.85}
            disabled={isGoogleLoading}
            accessibilityRole="button"
            accessibilityLabel={t('onboarding.continueWithGoogle')}
          >
            {isGoogleLoading ? (
              <ActivityIndicator size="small" color={colors.onboarding.primary} />
            ) : (
              <>
                <Image
                  source={{
                    uri: 'https://developers.google.com/identity/images/g-logo.png',
                  }}
                  style={styles.googleIcon}
                  resizeMode="contain"
                  accessibilityLabel="Google logo"
                />
                <Text style={styles.googleButtonText}>
                  {t('onboarding.continueWithGoogle')}
                </Text>
              </>
            )}
          </TouchableOpacity>

          {/* HIPAA note in a light-green pill with lock icon */}
          <View
            style={styles.hipaaPill}
            accessibilityRole="text"
            accessibilityLabel={t('onboarding.hipaaNotice')}
          >
            <Feather
              name="lock"
              size={14}
              color={colors.onboarding.primary}
              style={styles.hipaaIcon}
            />
            <Text style={styles.hipaaText}>
              {t('onboarding.hipaaNotice')}
            </Text>
          </View>

          {/* Small centered text: Terms & Privacy Policy links */}
          <View style={styles.termsRow}>
            <Text style={styles.termsBaseText}>
              {t('onboarding.termsNotice')}
            </Text>
            <TouchableOpacity
              onPress={openTerms}
              accessibilityRole="link"
              accessibilityLabel={t('onboarding.terms')}
            >
              <Text style={styles.termsLink}>{t('onboarding.terms')}</Text>
            </TouchableOpacity>
            <Text style={styles.termsBaseText}>{t('onboarding.and')}</Text>
            <TouchableOpacity
              onPress={openPrivacy}
              accessibilityRole="link"
              accessibilityLabel={t('onboarding.privacyPolicy')}
            >
              <Text style={styles.termsLink}>
                {t('onboarding.privacyPolicy')}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>

      {/* Language Bottom Sheet Modal */}
      <LanguageSheet
        visible={languageSheetVisible}
        onClose={() => setLanguageSheetVisible(false)}
        currentLanguage={currentLanguage}
        onSelectLanguage={handleSelectLanguage}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.onboarding.background,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 12,
    minHeight: 620,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
    marginBottom: 8,
  },
  skipButton: {
    minWidth: 44,
    minHeight: 44,
    justifyContent: 'center',
    alignItems: 'flex-start',
    paddingVertical: 10,
    paddingHorizontal: 8,
  },
  skipText: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.onboarding.textBody,
  },
  skipPlaceholder: {
    width: 44,
    height: 44,
  },
  logoBlock: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 4,
  },
  logoBadge: {
    width: 52,
    height: 52,
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 3,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: colors.onboarding.border,
  },
  logoTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.onboarding.primary,
    marginBottom: 4,
    textAlign: 'center',
  },
  logoSubtitle: {
    fontSize: 13,
    color: colors.onboarding.textBody,
    textAlign: 'center',
    maxWidth: 280,
    lineHeight: 18,
  },
  carouselContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: -20,
  },
  returningUserSpacer: {
    flex: 1,
    minHeight: 80,
  },
  bottomBlock: {
    width: '100%',
    paddingTop: 12,
  },
  mobileButton: {
    flexDirection: 'row',
    height: 52,
    borderRadius: 12,
    backgroundColor: colors.onboarding.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
    paddingHorizontal: 16,
    shadowColor: colors.onboarding.primary,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 5,
    elevation: 3,
  },
  buttonIcon: {
    marginRight: 10,
  },
  mobileButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  googleButton: {
    flexDirection: 'row',
    height: 52,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: colors.onboarding.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
    paddingHorizontal: 16,
  },
  googleIcon: {
    width: 20,
    height: 20,
    marginRight: 10,
  },
  googleButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.onboarding.textHeading,
  },
  hipaaPill: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.onboarding.lightGreen,
    borderRadius: 20,
    paddingVertical: 8,
    paddingHorizontal: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.onboarding.border,
  },
  hipaaIcon: {
    marginRight: 6,
  },
  hipaaText: {
    fontSize: 11.5,
    fontWeight: '500',
    color: colors.onboarding.primary,
    textAlign: 'center',
    flexShrink: 1,
  },
  termsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 8,
    marginBottom: 4,
  },
  termsBaseText: {
    fontSize: 12,
    color: colors.onboarding.textBody,
  },
  termsLink: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.onboarding.primary,
    textDecorationLine: 'underline',
  },
});
