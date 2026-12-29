import { Pressable, StyleSheet, Text } from 'react-native';

import { Icon, type IconName } from './Icon';
import { shadow, useColors } from './theme';

type Props = { icon?: IconName; label: string; onPress: () => void };

/** A button that stands on the map and says what it does. */
export function TextButton({ icon, label, onPress }: Props) {
  const colors = useColors();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        shadow,
        { backgroundColor: colors.surface },
        pressed && styles.pressed,
      ]}
    >
      {icon && <Icon name={icon} color={colors.text} size={18} />}
      <Text style={[styles.text, { color: colors.text }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 8,
    minHeight: 44,
    paddingHorizontal: 14,
    borderRadius: 12,
  },
  pressed: { opacity: 0.6 },
  text: { fontSize: 13, fontWeight: '600' },
});
