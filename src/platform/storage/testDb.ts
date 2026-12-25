/** Test helper: runs real SQL on Node's SQLite behind the expo-sqlite methods the app uses. */
import type { SQLiteDatabase } from 'expo-sqlite';

type Param = string | number | null;

const { DatabaseSync } = process.getBuiltinModule('node:sqlite');

export function openMemoryDb() {
  const raw = new DatabaseSync(':memory:');
  const db = {
    execAsync: async (sql: string) => raw.exec(sql),
    runAsync: async (sql: string, params: Param[] = []) => raw.prepare(sql).run(...params),
    getFirstAsync: async (sql: string, params: Param[] = []) =>
      raw.prepare(sql).get(...params) ?? null,
    getAllAsync: async (sql: string, params: Param[] = []) => raw.prepare(sql).all(...params),
    withTransactionAsync: async (task: () => Promise<void>) => {
      raw.exec('BEGIN');
      await task();
      raw.exec('COMMIT');
    },
  };
  return { raw, db: db as unknown as SQLiteDatabase };
}
