/**
 * @jest-environment node
 */
import { migrate } from './migrations';
import { openMemoryDb } from './testDb';

test('creates the schema once and keeps data on the next start', async () => {
  const { raw, db } = openMemoryDb();
  await migrate(db);
  raw.exec(`INSERT INTO trades (id, symbol, market, side, quantity, entry_price, currency, opened_at)
            VALUES ('1', 'BTC', 'crypto', 'long', '0.1', '100', 'USDT', '2026-01-01T00:00:00Z')`);
  await migrate(db);
  expect(raw.prepare('SELECT COUNT(*) AS n FROM trades').get()).toMatchObject({ n: 1 });
  expect(raw.prepare('PRAGMA user_version').get()).toMatchObject({ user_version: 1 });
});
