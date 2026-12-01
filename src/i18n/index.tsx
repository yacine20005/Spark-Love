import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { contentFor, type Content } from './content';

export type { Content };
import auth from './strings/auth';
import common from './strings/common';
import errors from './strings/errors';
import home from './strings/home';
import journal from './strings/journal';
import link from './strings/link';
import nav from './strings/nav';
import profile from './strings/profile';
import quiz from './strings/quiz';
import swipe from './strings/swipe';

export type Language = 'en' | 'fr';
export type LanguagePreference = 'system' | Language;

const STORAGE_KEY = 'spark-love.language';

const namespaces = { auth, common, errors, home, journal, link, nav, profile, quiz, swipe };
type Namespaces = typeof namespaces;
export type Strings = { [K in keyof Namespaces]: Namespaces[K]['en'] };

const pick = (lang: Language) =>
  Object.fromEntries(Object.entries(namespaces).map(([k, ns]) => [k, ns[lang]])) as Strings;
const dictionaries: Record<Language, Strings> = { en: pick('en'), fr: pick('fr') };

const LOCALES: Record<Language, string> = { en: 'en-US', fr: 'fr-FR' };

export function deviceLanguage(): Language {
  let tag = '';
  try {
    tag = (typeof navigator !== 'undefined' && navigator.language) || Intl.DateTimeFormat().resolvedOptions().locale;
  } catch {
    // Fall back to English.
  }
  return tag?.toLowerCase().startsWith('fr') ? 'fr' : 'en';
}

// Mirrors the provider so non-React code (alerts, error messages, API calls) speaks the same language.
let current: Language = deviceLanguage();

/** Active UI strings, for code outside React components. Inside components prefer `useI18n().t`. */
export const strings = (): Strings => dictionaries[current];
export const language = (): Language => current;
/** BCP 47 tag for `toLocaleDateString` and friends. */
export const locale = (): string => LOCALES[current];

type I18n = {
  t: Strings;
  lang: Language;
  locale: string;
  preference: LanguagePreference;
  setPreference: (p: LanguagePreference) => void;
  /** Display text for curated DB content (categories, questions, date ideas) and spark prompts. */
  c: Content;
};

const make = (lang: Language, preference: LanguagePreference, setPreference: I18n['setPreference']): I18n => ({
  t: dictionaries[lang],
  lang,
  locale: LOCALES[lang],
  preference,
  setPreference,
  c: contentFor(lang),
});

const I18nContext = createContext<I18n>(make(current, 'system', () => {}));

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [preference, setPref] = useState<LanguagePreference>('system');

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((v) => (v === 'en' || v === 'fr') && setPref(v))
      .catch(() => {});
  }, []);

  const value = useMemo(() => {
    const lang = preference === 'system' ? deviceLanguage() : preference;
    current = lang;
    if (typeof document !== 'undefined') document.documentElement.lang = lang;
    return make(lang, preference, (p) => {
      setPref(p);
      (p === 'system' ? AsyncStorage.removeItem(STORAGE_KEY) : AsyncStorage.setItem(STORAGE_KEY, p)).catch(() => {});
    });
  }, [preference]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export const useI18n = () => useContext(I18nContext);
