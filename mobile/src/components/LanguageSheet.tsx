import React from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Pressable,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { Feather } from '@expo/vector-icons';
import { colors } from '@/theme/colors';

interface LanguageSheetProps {
  visible: boolean;
  onClose: () => void;
  currentLanguage: 'en' | 'ta' | 'hi';
  onSelectLanguage: (lang: 'en' | 'ta' | 'hi') => void;
}

interface LanguageOption {
  code: 'en' | 'ta' | 'hi';
  name: string;
  nativeName: string;
}

const LANGUAGES: LanguageOption[] = [
  { code: 'en', name: 'English', nativeName: 'English' },
  { code: 'ta', name: 'Tamil', nativeName: 'தமிழ்' },
  { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी' },
];

export const LanguageSheet: React.FC<LanguageSheetProps> = ({
  visible,
  onClose,
  currentLanguage,
  onSelectLanguage,
}) => {
  const { t } = useTranslation();

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable style={styles.sheet} onPress={(e) => e.stopPropagation()}>
          <View style={styles.indicator} />

          <View style={styles.header}>
            <Text style={styles.title}>{t('onboarding.language.title')}</Text>
            <TouchableOpacity
              onPress={onClose}
              style={styles.closeButton}
              accessibilityRole="button"
              accessibilityLabel="Close language selector"
            >
              <Feather name="x" size={20} color={colors.onboarding.textBody} />
            </TouchableOpacity>
          </View>

          <View style={styles.optionsList}>
            {LANGUAGES.map((lang) => {
              const isSelected = currentLanguage === lang.code;
              return (
                <TouchableOpacity
                  key={lang.code}
                  style={[
                    styles.optionItem,
                    isSelected && styles.optionItemSelected,
                  ]}
                  onPress={() => {
                    onSelectLanguage(lang.code);
                    onClose();
                  }}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: isSelected }}
                  accessibilityLabel={`${lang.nativeName} (${lang.name})`}
                >
                  <View style={styles.optionTextContainer}>
                    <Text
                      style={[
                        styles.optionNativeText,
                        isSelected && styles.optionTextSelected,
                      ]}
                    >
                      {lang.nativeName}
                    </Text>
                    <Text style={styles.optionSubText}>{lang.name}</Text>
                  </View>

                  {isSelected && (
                    <Feather
                      name="check"
                      size={20}
                      color={colors.onboarding.primary}
                    />
                  )}
                </TouchableOpacity>
              );
            })}
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 12,
    paddingBottom: 36,
    paddingHorizontal: 20,
    minHeight: 280,
  },
  indicator: {
    width: 40,
    height: 4,
    backgroundColor: '#E2E8F0',
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.onboarding.textHeading,
  },
  closeButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F1F5F9',
  },
  optionsList: {
    gap: 10,
  },
  optionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    backgroundColor: '#FAFCFB',
    minHeight: 52,
  },
  optionItemSelected: {
    borderColor: colors.onboarding.primary,
    backgroundColor: colors.onboarding.lightGreen,
  },
  optionTextContainer: {
    flexDirection: 'column',
  },
  optionNativeText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.onboarding.textHeading,
  },
  optionTextSelected: {
    color: colors.onboarding.primary,
  },
  optionSubText: {
    fontSize: 12,
    color: colors.onboarding.textBody,
    marginTop: 2,
  },
});
