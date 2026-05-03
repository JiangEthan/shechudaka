import * as SQLite from 'expo-sqlite';

export interface ClockRecord {
  id: number;
  date: string;        // YYYY-MM-DD
  checkin: number;     // minutes since midnight
  checkout: number | null;
  is_weekend: number;  // 0 or 1
  overtime_minutes: number;
}

let db: SQLite.SQLiteDatabase | null = null;

async function getDb(): Promise<SQLite.SQLiteDatabase> {
  if (!db) {
    db = await SQLite.openDatabaseAsync('clockin.db');
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS records (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        date TEXT NOT NULL UNIQUE,
        checkin INTEGER NOT NULL,
        checkout INTEGER,
        is_weekend INTEGER NOT NULL DEFAULT 0,
        overtime_minutes INTEGER NOT NULL DEFAULT 0
      );
    `);
  }
  return db;
}

export async function upsertRecord(record: Omit<ClockRecord, 'id'>): Promise<void> {
  const db = await getDb();
  await db.runAsync(
    `INSERT INTO records (date, checkin, checkout, is_weekend, overtime_minutes)
     VALUES (?, ?, ?, ?, ?)
     ON CONFLICT(date) DO UPDATE SET
       checkin = excluded.checkin,
       checkout = excluded.checkout,
       is_weekend = excluded.is_weekend,
       overtime_minutes = excluded.overtime_minutes`,
    record.date, record.checkin, record.checkout ?? null,
    record.is_weekend, record.overtime_minutes
  );
}

export async function getRecord(date: string): Promise<ClockRecord | null> {
  const db = await getDb();
  return db.getFirstAsync<ClockRecord>('SELECT * FROM records WHERE date = ?', date);
}

export async function getRecordsByMonth(yearMonth: string): Promise<ClockRecord[]> {
  const db = await getDb();
  return db.getAllAsync<ClockRecord>(
    'SELECT * FROM records WHERE date LIKE ? ORDER BY date ASC',
    `${yearMonth}%`
  );
}

export async function getAllRecords(): Promise<ClockRecord[]> {
  const db = await getDb();
  return db.getAllAsync<ClockRecord>('SELECT * FROM records ORDER BY date ASC');
}

export async function deleteRecord(date: string): Promise<void> {
  const db = await getDb();
  await db.runAsync('DELETE FROM records WHERE date = ?', date);
}
