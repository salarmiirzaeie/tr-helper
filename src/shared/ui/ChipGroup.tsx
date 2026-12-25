import { Pressable, StyleSheet, Text, View } from 'react-native';

import { fontSize, minTouchSize, radius, spacing, useTheme } from '@/shared/theme';

type Props<T extends string> = {
  label: string;
  options: Record<T, string>;
  value: T;
  onChange: (value: T) => void;
};

export function ChipGroup<T extends string>({ label, options, value, onChange }: Props<T>) {
  const theme = useTheme();
  return (
    <View style={styles.group} accessibilityRole="radiogroup" accessibilityLabel={label}>
      <Text style={[styles.label, { color: theme.textMuted }]}>{label}</Text>
      <View style={styles.row}>
        {(Object.keys(options) as T[]).map((key) => {
          const selected = key === value;
          return (
            <Pressable
              key={key}
              accessibilityRole="radio"
              accessibilityState={{ checked: selected }}
              onPress={() => onChange(key)}
              style={[styles.chip, { backgroundColor: selected ? theme.primary : theme.surface }]}>
              <Text style={[styles.text, { color: selected ? theme.background : theme.text }]}>
                {options[key]}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  group: { gap: spacing.xs },
  label: { fontSize: fontSize.sm },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  chip: {
    minHeight: minTouchSize,
    minWidth: minTouchSize,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: { fontSize: fontSize.md },
});
