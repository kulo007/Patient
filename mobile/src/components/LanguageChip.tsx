import React from 'react';
import { TouchableOpacity, Text, StyleSheet } from 'react-native';
import { colors } from '@/theme/colors';

interface LanguageChipProps {
  onPress: () => void;
  currentLanguage: 'en' | 'ta' | 'hi';
}

const LANGUAGE_LABELS: Record<'en' | 'ta' | 'hi', string> = {
  en: 'English',
  ta: 'தமிழ்',
  hi: 'हिन्दी',
};

export const LanguageChip: React.FC<LanguageChipProps> = ({
  onPress,
  currentLanguage,
}) => {
  const label = LANGUAGE_LABELS[currentLanguage] || 'English';

  return (
    <TouchableOpacity
      style={styles.chip}
      onPress={onPress}
      activeOpacity={0.7}
      accessibilityRole="button"
      accessibilityLabel={`Select Language, currently ${label}`}
      accessibilityHint="Opens language selection sheet"
      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
    >
      <Text style={styles.text}>{label} ▾</Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  chip: {
    minWidth: 44,
    minHeight: 44,
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    borderWidth: 1,
    borderColor: colors.onboarding.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  text: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.onboarding.primary,
  },
});
