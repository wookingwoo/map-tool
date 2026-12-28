import { createContext, use, useEffect, type PropsWithChildren } from 'react';
import { Platform } from 'react-native';

import { defaultLocale, messages, type Locale } from './locales';

const LocaleContext = createContext<Locale>(defaultLocale);

export function LocaleProvider({ locale, children }: PropsWithChildren<{ locale: Locale }>) {
  // The built pages already have it (scripts/set-page-language.mjs). This covers a visitor
  // who came through the start page, which changes the page without loading a new one.
  useEffect(() => {
    if (Platform.OS === 'web') document.documentElement.lang = locale;
  }, [locale]);

  return <LocaleContext value={locale}>{children}</LocaleContext>;
}

export function useLocale(): Locale {
  return use(LocaleContext);
}

export function useMessages() {
  return messages[use(LocaleContext)];
}
