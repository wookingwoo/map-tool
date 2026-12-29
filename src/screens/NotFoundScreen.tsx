import { getLocales } from 'expo-localization';
import { Link } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { matchLocale, messages } from '@/i18n/locales';
import { useColors } from '@/ui/theme';
import { useHydrated } from '@/ui/use-hydrated';

export function NotFoundScreen() {
  const colors = useColors();
  const hydrated = useHydrated();
  const { notFound: text } =
    messages[matchLocale(hydrated ? getLocales().map(({ languageCode }) => languageCode) : [])];

  return (
    <View style={[styles.page, { backgroundColor: colors.surface }]}>
      <Text role="heading" style={[styles.title, { color: colors.text }]}>
        {text.title}
      </Text>
      <Link href="/" style={[styles.link, { color: colors.primary }]}>
        {text.back}
      </Link>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, padding: 24 },
  title: { fontSize: 20, fontWeight: '700', textAlign: 'center' },
  link: { fontSize: 16, padding: 10 },
});
