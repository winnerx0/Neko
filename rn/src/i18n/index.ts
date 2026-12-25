import i18next from 'i18next';
import { initReactI18next } from 'react-i18next';

import en from './en.json';

export const resources = {
  en: {
    translation: en,
  },
} as const;

export function initI18n() {
  if (!i18next.isInitialized) {
    i18next.use(initReactI18next).init({
      lng: 'en',
      fallbackLng: 'en',
      resources,
      interpolation: {
        escapeValue: false,
      },
    });
  }
  return i18next;
}

export default i18next;
