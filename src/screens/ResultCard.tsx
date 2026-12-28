import * as Clipboard from 'expo-clipboard';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { formatDecimal, formatDms, type Coordinate } from '@/geo/coordinate';
import { useMessages } from '@/i18n/context';
import type { ReverseOutcome } from '@/lookup/types';
import { Icon } from '@/ui/Icon';
import { IconButton } from '@/ui/IconButton';
import { Sources } from '@/ui/Sources';
import { shadow, useColors } from '@/ui/theme';

export type Selection = {
  coordinate: Coordinate;
  name: string | null;
  address: ReverseOutcome | 'loading';
};

export function ResultCard({ selection, onClose }: { selection: Selection; onClose: () => void }) {
  const colors = useColors();
  const { result: text } = useMessages();
  const { coordinate, name, address } = selection;
  const found = address !== 'loading' && address.status === 'ok' ? address : null;

  return (
    <View style={[styles.card, shadow, { backgroundColor: colors.surface }]}>
      <View style={styles.header}>
        <Text role="heading" aria-level={2} style={[styles.title, { color: colors.text }]}>
          {name ?? text.title}
        </Text>
        <IconButton icon="close" label={text.close} onPress={onClose} />
      </View>

      <ScrollView style={styles.body} contentContainerStyle={styles.bodyContent}>
        <View aria-live="polite">
          {found?.items.map((line) => (
            <CopyRow key={line.kind} label={text[line.kind]} value={line.text} />
          ))}
          {!found && (
            <Text style={[styles.message, { color: colors.muted }]}>
              {address === 'loading'
                ? text.loading
                : text[address.status as 'empty' | 'unavailable']}
            </Text>
          )}
        </View>

        <CopyRow label={text.decimal} value={formatDecimal(coordinate)} />
        <CopyRow label={text.dms} value={formatDms(coordinate)} />

        {found && (
          <View style={styles.sources}>
            <Sources sources={found.sources} />
          </View>
        )}
      </ScrollView>
    </View>
  );
}

function CopyRow({ label, value }: { label: string; value: string }) {
  const colors = useColors();
  const { result: text } = useMessages();
  const [copiedValue, setCopiedValue] = useState<string | null>(null);
  const copied = copiedValue === value;

  useEffect(() => {
    if (copiedValue === null) return;
    const timer = setTimeout(() => setCopiedValue(null), 1500);
    return () => clearTimeout(timer);
  }, [copiedValue]);

  const copy = async () => {
    if (await Clipboard.setStringAsync(value).catch(() => false)) setCopiedValue(value);
  };

  return (
    <View style={[styles.row, { borderColor: colors.line }]}>
      <View style={styles.rowText}>
        <Text style={[styles.label, { color: colors.muted }]}>{label}</Text>
        <Text selectable style={[styles.value, { color: colors.text }]}>
          {value}
        </Text>
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${label} ${copied ? text.copied : text.copy}`}
        onPress={copy}
        style={({ pressed }) => [
          styles.copy,
          { backgroundColor: colors.field },
          pressed && styles.pressed,
        ]}
      >
        <Icon name={copied ? 'check' : 'copy'} color={colors.primary} size={16} />
        <Text style={[styles.copyText, { color: colors.primary }]}>
          {copied ? text.copied : text.copy}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { flexShrink: 1, minHeight: 120, borderRadius: 16, overflow: 'hidden' },
  body: { flexGrow: 0, flexShrink: 1 },
  bodyContent: { paddingBottom: 8 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 18,
    paddingRight: 6,
    paddingTop: 6,
  },
  title: { flex: 1, minWidth: 0, fontSize: 17, lineHeight: 24, fontWeight: '700' },
  message: { paddingHorizontal: 18, paddingBottom: 12, fontSize: 14, lineHeight: 20 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginHorizontal: 18,
    paddingVertical: 6,
    borderTopWidth: 1,
  },
  rowText: { flex: 1, minWidth: 0 },
  label: { fontSize: 12, lineHeight: 17 },
  value: { fontSize: 15, lineHeight: 21, fontVariant: ['tabular-nums'] },
  copy: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    minHeight: 36,
    paddingHorizontal: 12,
    borderRadius: 10,
  },
  copyText: { fontSize: 13, fontWeight: '600' },
  pressed: { opacity: 0.6 },
  sources: { paddingHorizontal: 18, paddingTop: 6, paddingBottom: 6 },
});
