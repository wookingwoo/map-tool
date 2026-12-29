import { useLocalSearchParams } from 'expo-router';
import type { GenerateMetadataFunction } from 'expo-server';

import { LocaleProvider } from '@/i18n/context';
import { isLocale, locales } from '@/i18n/locales';
import { MapScreen } from '@/screens/MapScreen';
import { NotFoundScreen } from '@/screens/NotFoundScreen';
import { pageMetadata } from '@/seo/metadata';

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export const generateMetadata: GenerateMetadataFunction = (_request, { locale }) =>
  pageMetadata(isLocale(locale) ? locale : null);

export default function MapPage() {
  const { locale } = useLocalSearchParams<{ locale: string }>();
  if (!isLocale(locale)) return <NotFoundScreen />;

  return (
    <LocaleProvider key={locale} locale={locale}>
      <MapScreen />
    </LocaleProvider>
  );
}
