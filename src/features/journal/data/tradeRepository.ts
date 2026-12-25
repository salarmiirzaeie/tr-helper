import type { SQLiteDatabase } from 'expo-sqlite';
import { z } from 'zod';

import { CURRENCIES, MARKETS, SIDES, type Trade } from '../domain/trade';

export const PAGE_SIZE = 50;

const rowSchema = z
  .object({
    id: z.string(),
    symbol: z.string(),
    market: z.enum(MARKETS),
    side: z.enum(SIDES),
    quantity: z.string(),
    entry_price: z.string(),
    exit_price: z.string().nullable(),
    fee: z.string(),
    currency: z.enum(CURRENCIES),
    opened_at: z.string(),
    closed_at: z.string().nullable(),
    note: z.string(),
  })
  .transform(({ entry_price, exit_price, opened_at, closed_at, ...rest }): Trade => ({
    ...rest,
    entryPrice: entry_price,
    exitPrice: exit_price,
    openedAt: opened_at,
    closedAt: closed_at,
  }));

export async function listTrades(db: SQLiteDatabase, offset = 0): Promise<Trade[]> {
  const rows = await db.getAllAsync(
    'SELECT * FROM trades ORDER BY opened_at DESC, id DESC LIMIT ? OFFSET ?',
    [PAGE_SIZE, offset],
  );
  return rows.map((row) => rowSchema.parse(row));
}

export async function findTrade(db: SQLiteDatabase, id: string): Promise<Trade | null> {
  const row = await db.getFirstAsync('SELECT * FROM trades WHERE id = ?', [id]);
  return row ? rowSchema.parse(row) : null;
}

export async function saveTrade(db: SQLiteDatabase, t: Trade): Promise<void> {
  await db.runAsync(
    `INSERT INTO trades (id, symbol, market, side, quantity, entry_price, exit_price, fee,
                         currency, opened_at, closed_at, note)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT (id) DO UPDATE SET
       symbol = excluded.symbol, market = excluded.market, side = excluded.side,
       quantity = excluded.quantity, entry_price = excluded.entry_price,
       exit_price = excluded.exit_price, fee = excluded.fee, currency = excluded.currency,
       opened_at = excluded.opened_at, closed_at = excluded.closed_at, note = excluded.note`,
    [
      t.id,
      t.symbol,
      t.market,
      t.side,
      t.quantity,
      t.entryPrice,
      t.exitPrice,
      t.fee,
      t.currency,
      t.openedAt,
      t.closedAt,
      t.note,
    ],
  );
}

export async function deleteTrade(db: SQLiteDatabase, id: string): Promise<void> {
  await db.runAsync('DELETE FROM trades WHERE id = ?', [id]);
}
