import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { toPersianDigits } from '@/shared/i18n/digits';
import { parseDecimal } from '@/shared/money/decimal';
import { fontSize, radius, spacing, useTheme } from '@/shared/theme';
import { TextField } from '@/shared/ui/TextField';

import { calculatePositionSize, type PositionSizeError } from '../domain/positionSize';

const FIELDS: { key: PositionSizeError; label: string }[] = [
  { key: 'capital', label: 'سرمایه' },
  { key: 'riskPercent', label: 'درصد ریسک' },
  { key: 'entry', label: 'قیمت ورود' },
  { key: 'stop', label: 'حد ضرر' },
  { key: 'feePercent', label: 'کارمزد هر طرف (درصد)' },
];

const INITIAL: Record<PositionSizeError, string> = {
  capital: '',
  riskPercent: '1',
  entry: '',
  stop: '',
  feePercent: '0',
};

function compute(values: Record<PositionSizeError, string>) {
  const capital = parseDecimal(values.capital);
  const riskPercent = parseDecimal(values.riskPercent);
  const entry = parseDecimal(values.entry);
  const stop = parseDecimal(values.stop);
  const feePercent = parseDecimal(values.feePercent);
  if (!capital || !riskPercent || !entry || !stop || !feePercent) return null;
  return calculatePositionSize({ capital, riskPercent, entry, stop, feePercent });
}

export function PositionSizeScreen() {
  const theme = useTheme();
  const [values, setValues] = useState(INITIAL);
  const result = compute(values);

  return (
    <ScrollView
      style={{ backgroundColor: theme.background }}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled">
      {FIELDS.map(({ key, label }) => (
        <TextField
          key={key}
          label={label}
          numeric
          value={values[key]}
          onChangeText={(text) => setValues((v) => ({ ...v, [key]: text }))}
        />
      ))}

      {result === null && (
        <Text style={[styles.label, { color: theme.textMuted }]}>
          برای محاسبه، همه فیلدها را با عدد پر کن.
        </Text>
      )}
      {result?.ok === false && (
        <Text style={[styles.label, { color: theme.danger }]}>
          مقدار «{FIELDS.find((f) => f.key === result.error)?.label}» معتبر نیست.
        </Text>
      )}
      {result?.ok && (
        <View style={[styles.result, { backgroundColor: theme.surface }]}>
          <ResultRow label="حجم معامله" value={result.quantity.toString()} />
          <ResultRow label="ارزش معامله" value={result.positionValue.toFixed(2)} />
          <ResultRow label="مبلغ در خطر" value={result.riskAmount.toFixed(2)} />
          {result.exceedsCapital && (
            <Text style={[styles.label, { color: theme.danger }]}>
              ارزش معامله از سرمایه بیشتر است.
            </Text>
          )}
        </View>
      )}
    </ScrollView>
  );
}

function ResultRow({ label, value }: { label: string; value: string }) {
  const theme = useTheme();
  return (
    <View style={styles.row}>
      <Text style={[styles.label, { color: theme.textMuted }]}>{label}</Text>
      <Text style={[styles.value, { color: theme.text }]}>{toPersianDigits(value)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.md, gap: spacing.md },
  label: { fontSize: fontSize.sm },
  result: { borderRadius: radius.md, padding: spacing.md, gap: spacing.sm },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  value: { fontSize: fontSize.lg, writingDirection: 'ltr' },
});
