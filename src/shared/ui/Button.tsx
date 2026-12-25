import { Pressable, StyleSheet, Text } from 'react-native';

import { fontSize, minTouchSize, radius, spacing, useTheme } from '@/shared/theme';

type Props = { title: string; onPress: () => void; disabled?: boolean; danger?: boolean };

export function Button({ title, onPress, disabled, danger }: Props) {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={[
        styles.button,
        { backgroundColor: danger ? theme.danger : theme.primary },
        disabled && styles.disabled,
      ]}>
      <Text style={[styles.text, { color: theme.background }]}>{title}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: minTouchSize,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabled: { opacity: 0.5 },
  text: { fontSize: fontSize.md },
});
