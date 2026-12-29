import { getLocales } from 'expo-localization';
import { Link, router } from 'expo-router';
import type { GenerateMetadataFunction } from 'expo-server';
import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { defaultLocale, locales, matchLocale, messages } from '@/i18n/locales';
import { pageMetadata } from '@/seo/metadata';
import { useColors } from '@/ui/theme';

export const generateMetadata: GenerateMetadataFunction = () => pageMetadata(null);

/** Sends people to their own language. Without scripts it is a plain list of languages. */
export default function Start() {
  const colors = useColors();

  useEffect(() => {
    router.replace(`/${matchLocale(getLocales().map(({ languageCode }) => languageCode))}`);
  }, []);

  return (
    <View style={[styles.page, { backgroundColor: colors.surface }]}>
      <Text role="heading" style={[styles.title, { color: colors.text }]}>
        {messages[defaultLocale].meta.title}
      </Text>
      {locales.map((locale) => (
        <Link key={locale} href={`/${locale}`} style={[styles.link, { color: colors.primary }]}>
          {messages[locale].languageName}
        </Link>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, padding: 24 },
  title: { fontSize: 20, fontWeight: '700', textAlign: 'center' },
  link: { fontSize: 16, padding: 10 },
});
