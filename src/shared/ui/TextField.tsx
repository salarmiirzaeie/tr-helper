import { StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native';

import { fontSize, minTouchSize, radius, spacing, useTheme } from '@/shared/theme';

type Props = TextInputProps & { label: string; error?: string; numeric?: boolean };

export function TextField({ label, error, numeric, style, ...input }: Props) {
  const theme = useTheme();
  return (
    <View style={styles.field}>
      <Text style={[styles.label, { color: theme.textMuted }]}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        keyboardType={numeric ? 'decimal-pad' : 'default'}
        style={[
          styles.input,
          { color: theme.text, backgroundColor: theme.surface },
          numeric && styles.numeric,
          style,
        ]}
        {...input}
      />
      {error && <Text style={[styles.label, { color: theme.danger }]}>{error}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  field: { gap: spacing.xs },
  label: { fontSize: fontSize.sm },
  input: {
    minHeight: minTouchSize,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    fontSize: fontSize.md,
  },
  numeric: { writingDirection: 'ltr', textAlign: 'right' },
});
