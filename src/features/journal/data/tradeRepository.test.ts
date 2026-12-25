/**
 * @jest-environment node
 */
import { migrate } from '@/platform/storage/migrations';
import { openMemoryDb } from '@/platform/storage/testDb';

import type { Trade } from '../domain/trade';
import { deleteTrade, findTrade, listTrades, PAGE_SIZE, saveTrade } from './tradeRepository';

const trade: Trade = {
  id: '1',
  symbol: 'BTC',
  market: 'crypto',
  side: 'long',
  quantity: '0.00000001',
  entryPrice: '123456789012345.678',
  exitPrice: null,
  fee: '0',
  currency: 'USDT',
  openedAt: '2026-01-01T00:00:00.000Z',
  closedAt: null,
  note: 'یادداشت',
};

async function setup() {
  const { db } = openMemoryDb();
  await migrate(db);
  return db;
}

test('saves, updates and deletes without losing precision', async () => {
  const db = await setup();
  await saveTrade(db, trade);
  expect(await findTrade(db, '1')).toEqual(trade);

  await saveTrade(db, { ...trade, exitPrice: '2' });
  expect(await listTrades(db)).toEqual([{ ...trade, exitPrice: '2' }]);

  await deleteTrade(db, '1');
  expect(await findTrade(db, '1')).toBeNull();
});

test('pages newest first', async () => {
  const db = await setup();
  for (let i = 0; i <= PAGE_SIZE; i++) {
    const openedAt = new Date(Date.UTC(2026, 0, 1, 0, i)).toISOString();
    await saveTrade(db, { ...trade, id: String(i), openedAt });
  }
  const first = await listTrades(db);
  expect(first).toHaveLength(PAGE_SIZE);
  expect(first[0].id).toBe(String(PAGE_SIZE));
  expect((await listTrades(db, PAGE_SIZE)).map((t) => t.id)).toEqual(['0']);
});
