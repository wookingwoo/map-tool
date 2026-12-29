import type { Metadata } from 'expo-server';

import { env } from '@/config/env';
import { defaultLocale, locales, messages, type Locale } from '@/i18n/locales';

const languages = {
  ...Object.fromEntries(locales.map((locale) => [locale, `${env.siteUrl}/${locale}`])),
  'x-default': `${env.siteUrl}/`,
};

/** `null` is the start page, which is not in any one language. */
export function pageMetadata(locale: Locale | null): Metadata {
  const { title, description } = messages[locale ?? defaultLocale].meta;
  const url = `${env.siteUrl}/${locale ?? ''}`;
  return {
    title,
    description,
    alternates: { canonical: url, languages },
    openGraph: { title, description, url, type: 'website', siteName: 'Maptool' },
  };
}
