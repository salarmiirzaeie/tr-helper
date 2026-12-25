import type { SQLiteDatabase } from 'expo-sqlite';

export const DATABASE_NAME = 'trade-journal.db';

/** Forward-only. Never edit a shipped entry; append a new one. */
const MIGRATIONS: readonly string[] = [
  `CREATE TABLE trades (
     id TEXT PRIMARY KEY NOT NULL,
     symbol TEXT NOT NULL,
     market TEXT NOT NULL CHECK (market IN ('crypto', 'gold_fx', 'iran_stock')),
     side TEXT NOT NULL CHECK (side IN ('long', 'short')),
     quantity TEXT NOT NULL,
     entry_price TEXT NOT NULL,
     exit_price TEXT,
     fee TEXT NOT NULL DEFAULT '0',
     currency TEXT NOT NULL CHECK (currency IN ('IRT', 'IRR', 'USD', 'USDT')),
     opened_at TEXT NOT NULL,
     closed_at TEXT,
     note TEXT NOT NULL DEFAULT ''
   );
   CREATE INDEX trades_opened_at ON trades (opened_at DESC);`,
];

export async function migrate(db: SQLiteDatabase): Promise<void> {
  await db.execAsync('PRAGMA journal_mode = WAL;');
  const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  for (let version = row?.user_version ?? 0; version < MIGRATIONS.length; version++) {
    await db.withTransactionAsync(async () => {
      await db.execAsync(MIGRATIONS[version]);
      await db.execAsync(`PRAGMA user_version = ${version + 1}`);
    });
  }
}
