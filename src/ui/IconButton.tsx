import { Pressable, StyleSheet, type PressableProps } from 'react-native';

import { Icon, type IconName } from './Icon';
import { shadow, useColors } from './theme';

type Props = Pick<PressableProps, 'onPress' | 'disabled'> & {
  icon: IconName;
  label: string;
  /** "floating" stands on the map; "plain" sits inside a panel. */
  variant?: 'floating' | 'plain' | 'primary';
};

export function IconButton({ icon, label, variant = 'plain', ...pressable }: Props) {
  const colors = useColors();
  const background = { plain: 'transparent', floating: colors.surface, primary: colors.primary };
  return (
    <Pressable
      {...pressable}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: background[variant] },
        variant === 'floating' && shadow,
        (pressed || pressable.disabled) && styles.dimmed,
      ]}
    >
      <Icon name={icon} color={variant === 'primary' ? colors.onPrimary : colors.text} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dimmed: { opacity: 0.6 },
});
