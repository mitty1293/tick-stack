import * as SQLite from 'expo-sqlite';

export const dbName = 'tickstack.db';

export async function getDb() {
  return await SQLite.openDatabaseAsync(dbName);
}

export async function initDb() {
  const db = await getDb();
  await db.execAsync(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS chores (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      target_interval_days INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS chore_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      chore_id INTEGER NOT NULL,
      done_at TEXT NOT NULL,
      FOREIGN KEY (chore_id) REFERENCES chores (id) ON DELETE CASCADE
    );
  `);
}
