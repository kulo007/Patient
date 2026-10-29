import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors } from '@/theme/colors';

interface OnboardingSlideProps {
  width: number;
  illustration: React.ReactNode;
  headline: string;
  text: string;
}

export const OnboardingSlide: React.FC<OnboardingSlideProps> = ({
  width,
  illustration,
  headline,
  text,
}) => {
  return (
    <View style={[styles.container, { width }]}>
      <View style={styles.illustrationWrapper}>
        {illustration}
      </View>
      <Text style={styles.headline} accessibilityRole="header">
        {headline}
      </Text>
      <Text style={styles.text}>
        {text}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  illustrationWrapper: {
    height: 220,
    width: 220,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  headline: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.onboarding.textHeading,
    textAlign: 'center',
    marginBottom: 8,
  },
  text: {
    fontSize: 14,
    color: colors.onboarding.textBody,
    textAlign: 'center',
    maxWidth: 300,
    lineHeight: 20,
  },
});
