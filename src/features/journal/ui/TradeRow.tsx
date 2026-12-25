import { Pressable, StyleSheet, Text, View } from 'react-native';

import { formatJalali } from '@/shared/date/jalali';
import { formatNumber, isolateLtr, toPersianDigits } from '@/shared/i18n/digits';
import { fontSize, minTouchSize, radius, spacing, useTheme } from '@/shared/theme';

import { netProfit, type Trade } from '../domain/trade';
import { CURRENCY_LABELS, SIDE_LABELS } from './labels';

export function TradeRow({ trade, onPress }: { trade: Trade; onPress: () => void }) {
  const theme = useTheme();
  const profit = netProfit(trade);
  const muted = [styles.small, { color: theme.textMuted }];

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={[styles.card, { backgroundColor: theme.surface }]}>
      <View style={styles.line}>
        <Text style={[styles.symbol, { color: theme.text }]}>{isolateLtr(trade.symbol)}</Text>
        {profit === null ? (
          <Text style={muted}>باز</Text>
        ) : (
          // The word carries the meaning; color only reinforces it.
          <Text style={[styles.small, { color: profit.lt(0) ? theme.danger : theme.success }]}>
            {profit.isZero() ? 'سر به سر' : profit.lt(0) ? 'زیان' : 'سود'}{' '}
            {formatNumber(profit.abs().toFixed())} {CURRENCY_LABELS[trade.currency]}
          </Text>
        )}
      </View>
      <View style={styles.line}>
        <Text style={muted}>
          {SIDE_LABELS[trade.side]} · {formatNumber(trade.quantity)} ×{' '}
          {formatNumber(trade.entryPrice)}
        </Text>
        <Text style={muted}>{isolateLtr(toPersianDigits(formatJalali(trade.openedAt)))}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    minHeight: minTouchSize,
    borderRadius: radius.md,
    padding: spacing.md,
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  line: { flexDirection: 'row', justifyContent: 'space-between', gap: spacing.sm },
  symbol: { fontSize: fontSize.md, fontWeight: 'bold' },
  small: { fontSize: fontSize.sm },
});
