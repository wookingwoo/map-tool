import { Link } from 'expo-router';
import { StyleSheet, Text } from 'react-native';

import { useMessages } from '@/i18n/context';
import type { Source } from '@/lookup/types';

import { useColors } from './theme';

/** The providers ask to be named wherever their data is shown. */
export function Sources({ sources }: { sources: Source[] }) {
  const colors = useColors();
  const { sources: label } = useMessages();
  const style = [styles.text, { color: colors.muted }];

  if (sources.includes('geoapify')) {
    return (
      <Text style={style}>
        <Link href="https://www.geoapify.com/" target="_blank">
          Powered by Geoapify
        </Link>
        {' · '}
        <Link href="https://www.openstreetmap.org/copyright" target="_blank">
          © OpenStreetMap contributors
        </Link>
      </Text>
    );
  }

  const names = [sources.includes('naver') && 'NAVER', sources.includes('kakao') && 'Kakao'];
  const shown = names.filter(Boolean).join(', ');
  return shown ? (
    <Text style={style}>
      {label}: {shown}
    </Text>
  ) : null;
}

const styles = StyleSheet.create({ text: { fontSize: 12, lineHeight: 16 } });
