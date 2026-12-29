import { useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { parseCoordinate, type Coordinate } from '@/geo/coordinate';
import { useLocale, useMessages } from '@/i18n/context';
import { lookup } from '@/lookup/lookup';
import type { Place, SearchOutcome } from '@/lookup/types';
import { IconButton } from '@/ui/IconButton';
import { Sources } from '@/ui/Sources';
import { shadow, useColors } from '@/ui/theme';

type Props = {
  getNear: () => Coordinate | null;
  onSelect: (coordinate: Coordinate, name: string | null) => void;
};

/**
 * Searches only when the user submits, not on every key: the worldwide provider's free quota
 * is counted per request.
 */
export function SearchPanel({ getNear, onSelect }: Props) {
  const colors = useColors();
  const locale = useLocale();
  const { search: text } = useMessages();
  const [query, setQuery] = useState('');
  const [result, setResult] = useState<SearchOutcome | 'searching' | null>(null);
  const latest = useRef(0);

  const reset = () => {
    latest.current += 1;
    setResult(null);
  };

  const submit = async () => {
    const trimmed = query.trim();
    if (!trimmed) return;
    reset();

    const coordinate = parseCoordinate(trimmed);
    if (coordinate) {
      onSelect(coordinate, null);
      return;
    }

    const turn = latest.current;
    setResult('searching');
    const outcome = await lookup({ kind: 'search', query: trimmed, near: getNear(), locale });
    if (turn === latest.current) setResult(outcome);
  };

  const select = (place: Place) => {
    reset();
    onSelect(place.coordinate, place.name);
  };

  const message = result === 'searching' ? text.searching : result && messageFor(result, text);

  return (
    <View style={[styles.panel, shadow, { backgroundColor: colors.surface }]}>
      <View style={styles.bar}>
        <TextInput
          value={query}
          onChangeText={setQuery}
          onSubmitEditing={submit}
          placeholder={text.placeholder}
          placeholderTextColor={colors.muted}
          accessibilityLabel={text.placeholder}
          returnKeyType="search"
          autoCapitalize="none"
          autoCorrect={false}
          style={[styles.input, { color: colors.text }]}
        />
        {query !== '' && (
          <IconButton
            icon="close"
            label={text.clear}
            onPress={() => {
              setQuery('');
              reset();
            }}
          />
        )}
        <IconButton icon="search" label={text.submit} variant="primary" onPress={submit} />
      </View>

      <View aria-live="polite">
        {message && <Text style={[styles.message, { color: colors.muted }]}>{message}</Text>}
      </View>

      {result !== null && result !== 'searching' && result.status === 'ok' && (
        <ScrollView style={styles.results} keyboardShouldPersistTaps="handled">
          {result.items.map((place) => (
            <Pressable
              key={place.id}
              accessibilityRole="button"
              onPress={() => select(place)}
              style={({ pressed }) => [
                styles.result,
                { borderColor: colors.line },
                pressed && { backgroundColor: colors.field },
              ]}
            >
              <Text style={[styles.name, { color: colors.text }]}>{place.name}</Text>
              {place.address && (
                <Text style={[styles.address, { color: colors.muted }]}>{place.address}</Text>
              )}
            </Pressable>
          ))}
          <View style={[styles.sources, { borderColor: colors.line }]}>
            <Sources sources={result.sources} />
          </View>
        </ScrollView>
      )}
    </View>
  );
}

function messageFor(result: SearchOutcome, text: { empty: string; unavailable: string }) {
  return result.status === 'ok' ? null : text[result.status];
}

const styles = StyleSheet.create({
  panel: { borderRadius: 16, overflow: 'hidden' },
  bar: { flexDirection: 'row', alignItems: 'center', gap: 4, padding: 6 },
  // 16 px keeps iPhone browsers from zooming into the page when the box gets focus.
  input: { flex: 1, minWidth: 0, height: 44, paddingHorizontal: 12, fontSize: 16 },
  message: {
    paddingHorizontal: 18,
    paddingTop: 4,
    paddingBottom: 14,
    fontSize: 14,
    lineHeight: 20,
  },
  results: { maxHeight: 320 },
  result: { paddingHorizontal: 18, paddingVertical: 12, gap: 2, borderTopWidth: 1 },
  name: { fontSize: 15, lineHeight: 21, fontWeight: '600' },
  address: { fontSize: 13, lineHeight: 19 },
  sources: { paddingHorizontal: 18, paddingVertical: 10, borderTopWidth: 1 },
});
