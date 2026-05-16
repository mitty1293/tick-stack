import { getDb } from './database';

export interface Chore {
  id: number;
  name: string;
  target_interval_days: number;
}

export interface ChoreLog {
  id: number;
  chore_id: number;
  done_at: string;
}

export interface ChoreWithLastLog extends Chore {
  last_done_at: string | null;
  days_since_last_done: number | null;
}

// 家事マスターの操作
export async function getChores(): Promise<Chore[]> {
  const db = await getDb();
  return await db.getAllAsync<Chore>('SELECT * FROM chores ORDER BY id ASC');
}

export async function getChoresWithLastLog(): Promise<ChoreWithLastLog[]> {
  const db = await getDb();
  const query = `
    SELECT 
      c.*,
      MAX(l.done_at) as last_done_at,
      CAST(julianday('now', 'localtime') - julianday(MAX(l.done_at)) AS INTEGER) as days_since_last_done
    FROM chores c
    LEFT JOIN chore_logs l ON c.id = l.chore_id
    GROUP BY c.id
    ORDER BY 
      CASE WHEN MAX(l.done_at) IS NULL THEN 1 ELSE 0 END DESC,
      CAST(julianday('now', 'localtime') - julianday(MAX(l.done_at)) AS INTEGER) - c.target_interval_days DESC
  `;
  return await db.getAllAsync<ChoreWithLastLog>(query);
}

export async function addChore(name: string, target_interval_days: number): Promise<number> {
  const db = await getDb();
  const result = await db.runAsync(
    'INSERT INTO chores (name, target_interval_days) VALUES (?, ?)',
    name,
    target_interval_days
  );
  return result.lastInsertRowId;
}

export async function updateChore(id: number, name: string, target_interval_days: number): Promise<void> {
  const db = await getDb();
  await db.runAsync(
    'UPDATE chores SET name = ?, target_interval_days = ? WHERE id = ?',
    name,
    target_interval_days,
    id
  );
}

export async function deleteChore(id: number): Promise<void> {
  const db = await getDb();
  await db.runAsync('DELETE FROM chores WHERE id = ?', id);
}

// 実施履歴の操作
export async function addChoreLog(chore_id: number, done_at_iso?: string): Promise<number> {
  const db = await getDb();
  // JSTでの現在時刻、または指定時刻を生成
  const date = done_at_iso ? new Date(done_at_iso) : new Date();
  const jstDate = new Date(date.getTime() + 9 * 60 * 60 * 1000);
  const dateStr = jstDate.toISOString().replace('T', ' ').substring(0, 19);

  const result = await db.runAsync(
    'INSERT INTO chore_logs (chore_id, done_at) VALUES (?, ?)',
    chore_id,
    dateStr
  );
  return result.lastInsertRowId;
}

export async function getChoreLogs(chore_id: number, limit: number = 3): Promise<ChoreLog[]> {
  const db = await getDb();
  return await db.getAllAsync<ChoreLog>(
    'SELECT * FROM chore_logs WHERE chore_id = ? ORDER BY done_at DESC LIMIT ?',
    chore_id,
    limit
  );
}

export async function getAllLogs(): Promise<ChoreLog[]> {
  const db = await getDb();
  return await db.getAllAsync<ChoreLog>('SELECT * FROM chore_logs ORDER BY id ASC');
}
