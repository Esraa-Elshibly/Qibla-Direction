import { getLocales } from 'expo-localization';
import { ar } from './ar';
import { en } from './en';

export type Locale = 'en' | 'ar';

export type Translations = Record<keyof typeof en, string>;

/**
 * Resolves UI locale from an explicit value or the device language.
 */
export function resolveLocale(explicit?: Locale): Locale {
  if (explicit === 'en' || explicit === 'ar') {
    return explicit;
  }

  const languageCode = getLocales()[0]?.languageCode ?? 'en';
  return languageCode.startsWith('ar') ? 'ar' : 'en';
}

/**
 * Returns the translation table for the given locale.
 */
export function getTranslations(locale: Locale): Translations {
  return locale === 'ar' ? ar : en;
}

/**
 * Returns translated N/S/E/W labels for the compass rose.
 */
export function getCardinalLabels(locale: Locale): {
  north: string;
  south: string;
  east: string;
  west: string;
} {
  const t = getTranslations(locale);
  return {
    north: t.north,
    south: t.south,
    east: t.east,
    west: t.west,
  };
}
