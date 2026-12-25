import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Alert, StyleSheet, Text, View } from 'react-native';

import { fontSize, spacing, useTheme } from '@/shared/theme';
import { Button } from '@/shared/ui/Button';

import { deleteTrade, findTrade, listTrades, saveTrade } from '../data/tradeRepository';
import type { Trade } from '../domain/trade';
import { TradeForm, type TradeDefaults } from './TradeForm';

type State =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; trade: Trade | null; defaults: TradeDefaults };

/** Creates a trade when `id` is absent, otherwise edits it. */
export function TradeScreen({ id }: { id?: string }) {
  const db = useSQLiteContext();
  const theme = useTheme();
  const [state, setState] = useState<State>({ status: 'loading' });
  const [saving, setSaving] = useState(false);

  const fetchState = useCallback(async (): Promise<State> => {
    try {
      const trade = id ? await findTrade(db, id) : null;
      if (id && !trade) return { status: 'error', message: 'این معامله پیدا نشد.' };
      const [latest] = await listTrades(db);
      const defaults: TradeDefaults = {
        market: latest?.market ?? 'crypto',
        currency: latest?.currency ?? 'USDT',
      };
      return { status: 'ready', trade, defaults };
    } catch (error) {
      console.error('Loading the trade failed', error);
      return { status: 'error', message: 'خواندن معامله ممکن نشد.' };
    }
  }, [db, id]);

  useEffect(() => {
    void fetchState().then(setState);
  }, [fetchState]);

  async function write(action: () => Promise<void>) {
    setSaving(true);
    try {
      await action();
      router.back();
    } catch (error) {
      console.error('Writing the trade failed', error);
      setSaving(false);
      Alert.alert('خطا', 'تغییرات ذخیره نشد. دوباره تلاش کن.');
    }
  }

  function confirmDelete(tradeId: string) {
    Alert.alert('حذف معامله', 'این کار برگشت‌پذیر نیست.', [
      { text: 'انصراف', style: 'cancel' },
      {
        text: 'حذف',
        style: 'destructive',
        onPress: () => void write(() => deleteTrade(db, tradeId)),
      },
    ]);
  }

  if (state.status === 'loading') return <ActivityIndicator style={styles.center} />;
  if (state.status === 'error') {
    return (
      <View style={[styles.center, { backgroundColor: theme.background }]}>
        <Text style={[styles.message, { color: theme.textMuted }]}>{state.message}</Text>
        <Button title="تلاش دوباره" onPress={() => void fetchState().then(setState)} />
      </View>
    );
  }

  const { trade, defaults } = state;
  return (
    <TradeForm
      trade={trade}
      defaults={defaults}
      saving={saving}
      onSubmit={(next) => void write(() => saveTrade(db, next))}
      onDelete={trade ? () => confirmDelete(trade.id) : undefined}
    />
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: 'center', padding: spacing.lg, gap: spacing.md },
  message: { fontSize: fontSize.md, textAlign: 'center' },
});
