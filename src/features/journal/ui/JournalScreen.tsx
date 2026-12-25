import { FlashList } from '@shopify/flash-list';
import { router } from 'expo-router';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { fontSize, spacing, useTheme } from '@/shared/theme';
import { Button } from '@/shared/ui/Button';

import { TradeRow } from './TradeRow';
import { useTradeList } from './useTradeList';

export function JournalScreen() {
  const theme = useTheme();
  const { state, reload, loadMore } = useTradeList();
  const message = [styles.message, { color: theme.textMuted }];

  return (
    <View style={[styles.screen, { backgroundColor: theme.background }]}>
      {state.status === 'loading' && <ActivityIndicator style={styles.center} />}
      {state.status === 'error' && (
        <View style={styles.center}>
          <Text style={message}>خواندن معاملات ممکن نشد.</Text>
          <Button title="تلاش دوباره" onPress={reload} />
        </View>
      )}
      {state.status === 'ready' && (
        <FlashList
          data={state.trades}
          keyExtractor={(trade) => trade.id}
          contentContainerStyle={styles.list}
          onEndReached={loadMore}
          ListEmptyComponent={<Text style={message}>هنوز معامله‌ای ثبت نشده است.</Text>}
          renderItem={({ item }) => (
            <TradeRow
              trade={item}
              onPress={() => router.push({ pathname: '/trade/[id]', params: { id: item.id } })}
            />
          )}
        />
      )}
      <View style={styles.footer}>
        <Button title="ثبت معامله" onPress={() => router.push('/trade/new')} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  center: { flex: 1, justifyContent: 'center', padding: spacing.lg, gap: spacing.md },
  list: { padding: spacing.md },
  message: { fontSize: fontSize.md, textAlign: 'center' },
  footer: { padding: spacing.md },
});
