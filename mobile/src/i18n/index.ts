import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import AppStorage from '@/utils/storage';
import en from '@/locales/en.json';
import ta from '@/locales/ta.json';
import hi from '@/locales/hi.json';

export const LANGUAGE_STORAGE_KEY = 'user_selected_language';

export const resources = {
  en: { translation: en },
  ta: { translation: ta },
  hi: { translation: hi },
};

export const changeLanguage = async (lng: 'en' | 'ta' | 'hi') => {
  try {
    await AppStorage.setItem(LANGUAGE_STORAGE_KEY, lng);
    await i18n.changeLanguage(lng);
  } catch (error) {
    console.error('Failed to change language:', error);
  }
};

export const initI18n = async () => {
  let savedLanguage: 'en' | 'ta' | 'hi' = 'en';
  try {
    const stored = await AppStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (stored && (stored === 'en' || stored === 'ta' || stored === 'hi')) {
      savedLanguage = stored;
    }
  } catch (e) {
    console.warn('Error reading language from AppStorage', e);
  }

  if (!i18n.isInitialized) {
    await i18n.use(initReactI18next).init({
      compatibilityJSON: 'v4',
      resources,
      lng: savedLanguage,
      fallbackLng: 'en',
      interpolation: {
        escapeValue: false,
      },
    });
  } else {
    await i18n.changeLanguage(savedLanguage);
  }
};

// Initialize with fallback
if (!i18n.isInitialized) {
  i18n.use(initReactI18next).init({
    compatibilityJSON: 'v4',
    resources,
    lng: 'en',
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false,
    },
  });
}

// Fire off async storage sync
initI18n();

export default i18n;
