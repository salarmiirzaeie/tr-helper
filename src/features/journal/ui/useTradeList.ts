import { useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useRef, useState } from 'react';

import { listTrades, PAGE_SIZE } from '../data/tradeRepository';
import type { Trade } from '../domain/trade';

type State =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; trades: Trade[]; hasMore: boolean };

export function useTradeList() {
  const db = useSQLiteContext();
  const [state, setState] = useState<State>({ status: 'loading' });
  const busy = useRef(false);

  const reload = useCallback(async () => {
    try {
      const trades = await listTrades(db);
      setState({ status: 'ready', trades, hasMore: trades.length === PAGE_SIZE });
    } catch (error) {
      console.error('Loading trades failed', error);
      setState({ status: 'error' });
    }
  }, [db]);

  // Re-read after returning from the form.
  useFocusEffect(
    useCallback(() => {
      void reload();
    }, [reload]),
  );

  const loadMore = useCallback(async () => {
    if (state.status !== 'ready' || !state.hasMore || busy.current) return;
    busy.current = true;
    try {
      const next = await listTrades(db, state.trades.length);
      setState({
        status: 'ready',
        trades: [...state.trades, ...next],
        hasMore: next.length === PAGE_SIZE,
      });
    } catch (error) {
      console.error('Loading more trades failed', error);
      setState({ status: 'error' });
    } finally {
      busy.current = false;
    }
  }, [db, state]);

  return { state, reload, loadMore };
}
