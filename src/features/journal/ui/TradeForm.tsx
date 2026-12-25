import { useState } from 'react';
import { ScrollView, StyleSheet } from 'react-native';

import { formatJalali, parseJalali } from '@/shared/date/jalali';
import { spacing, useTheme } from '@/shared/theme';
import { Button } from '@/shared/ui/Button';
import { ChipGroup } from '@/shared/ui/ChipGroup';
import { TextField } from '@/shared/ui/TextField';

import { validateTrade, type Trade, type TradeField, type TradeInput } from '../domain/trade';
import { CURRENCY_LABELS, MARKET_LABELS, SIDE_LABELS } from './labels';

const ERRORS: Record<TradeField, string> = {
  symbol: 'نماد را وارد کن.',
  quantity: 'حجم باید عددی بزرگ‌تر از صفر باشد.',
  entryPrice: 'قیمت ورود باید عددی بزرگ‌تر از صفر باشد.',
  exitPrice: 'قیمت خروج را خالی بگذار یا عددی بزرگ‌تر از صفر بنویس.',
  fee: 'کارمزد باید عدد صفر یا بیشتر باشد.',
};

/** Values carried over from the previous trade to save taps. */
export type TradeDefaults = Pick<Trade, 'market' | 'currency'>;

type Props = {
  trade: Trade | null;
  defaults: TradeDefaults;
  saving: boolean;
  onSubmit: (trade: Trade) => void;
  onDelete?: () => void;
};

const newId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

export function TradeForm({ trade, defaults, saving, onSubmit, onDelete }: Props) {
  const theme = useTheme();
  const [values, setValues] = useState<TradeInput>(() => ({
    symbol: trade?.symbol ?? '',
    market: trade?.market ?? defaults.market,
    side: trade?.side ?? 'long',
    quantity: trade?.quantity ?? '',
    entryPrice: trade?.entryPrice ?? '',
    exitPrice: trade?.exitPrice ?? '',
    fee: trade && trade.fee !== '0' ? trade.fee : '',
    currency: trade?.currency ?? defaults.currency,
    note: trade?.note ?? '',
  }));
  const [initialDate] = useState(() => formatJalali(trade?.openedAt ?? new Date().toISOString()));
  const [date, setDate] = useState(initialDate);
  const [errors, setErrors] = useState<TradeField[]>([]);
  const [dateError, setDateError] = useState(false);

  const set = <K extends keyof TradeInput>(key: K) => {
    return (value: TradeInput[K]) => setValues((v) => ({ ...v, [key]: value }));
  };
  const errorOf = (field: TradeField) => (errors.includes(field) ? ERRORS[field] : undefined);

  function submit() {
    const result = validateTrade(values);
    // An untouched date keeps the original time of day.
    const openedAt =
      date === initialDate ? (trade?.openedAt ?? new Date().toISOString()) : parseJalali(date);
    setErrors(result.ok ? [] : result.errors);
    setDateError(openedAt === null);
    if (!result.ok || openedAt === null) return;

    const { details } = result;
    onSubmit({
      ...details,
      id: trade?.id ?? newId(),
      openedAt,
      closedAt: details.exitPrice === null ? null : (trade?.closedAt ?? new Date().toISOString()),
    });
  }

  return (
    <ScrollView
      style={{ backgroundColor: theme.background }}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled">
      <TextField
        label="نماد"
        value={values.symbol}
        onChangeText={set('symbol')}
        error={errorOf('symbol')}
        autoCapitalize="characters"
        autoCorrect={false}
      />
      <ChipGroup
        label="بازار"
        options={MARKET_LABELS}
        value={values.market}
        onChange={set('market')}
      />
      <ChipGroup label="جهت" options={SIDE_LABELS} value={values.side} onChange={set('side')} />
      <ChipGroup
        label="واحد پول"
        options={CURRENCY_LABELS}
        value={values.currency}
        onChange={set('currency')}
      />
      <TextField
        label="حجم"
        numeric
        value={values.quantity}
        onChangeText={set('quantity')}
        error={errorOf('quantity')}
      />
      <TextField
        label="قیمت ورود"
        numeric
        value={values.entryPrice}
        onChangeText={set('entryPrice')}
        error={errorOf('entryPrice')}
      />
      <TextField
        label="قیمت خروج (خالی یعنی معامله باز)"
        numeric
        value={values.exitPrice}
        onChangeText={set('exitPrice')}
        error={errorOf('exitPrice')}
      />
      <TextField
        label="کارمزد کل"
        numeric
        value={values.fee}
        onChangeText={set('fee')}
        error={errorOf('fee')}
      />
      <TextField
        label="تاریخ ورود (مثل ۱۴۰۵/۱۰/۰۴)"
        value={date}
        onChangeText={setDate}
        error={dateError ? 'تاریخ معتبر نیست.' : undefined}
        keyboardType="numbers-and-punctuation"
      />
      <TextField
        label="یادداشت (اختیاری)"
        value={values.note}
        onChangeText={set('note')}
        multiline
      />
      <Button title="ذخیره" onPress={submit} disabled={saving} />
      {onDelete && <Button title="حذف معامله" onPress={onDelete} disabled={saving} danger />}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.md, gap: spacing.md },
});
