import { router } from 'expo-router';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { useLocale } from '@/i18n/context';
import { locales, messages } from '@/i18n/locales';
import { shadow, useColors } from '@/ui/theme';

export function LanguageSwitch() {
  const current = useLocale();
  const colors = useColors();
  return (
    <View style={[styles.group, shadow, { backgroundColor: colors.surface }]}>
      {locales.map((locale) => (
        <Pressable
          key={locale}
          role="link"
          aria-current={locale === current ? 'page' : undefined}
          onPress={() => {
            if (locale === current) return;
            // The Naver map fixes its language when its script loads, so the website starts over.
            if (Platform.OS === 'web') window.location.assign(`/${locale}`);
            else router.replace(`/${locale}`);
          }}
          style={[styles.item, locale === current && { backgroundColor: colors.field }]}
        >
          <Text style={[styles.text, { color: locale === current ? colors.text : colors.muted }]}>
            {messages[locale].languageName}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  group: { flexDirection: 'row', padding: 4, borderRadius: 12 },
  item: { minHeight: 36, justifyContent: 'center', paddingHorizontal: 12, borderRadius: 9 },
  text: { fontSize: 13, fontWeight: '600' },
});
