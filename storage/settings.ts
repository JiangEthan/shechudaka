import * as SQLite from 'expo-sqlite';

export interface OvertimeConfig {
  lunchStartMin: number;
  lunchEndMin: number;
  checkoutMin: number;
  standardEndCap: number;
  standardWorkHours: number;
}

export const DEFAULT_CONFIG: OvertimeConfig = {
  lunchStartMin: 720,
  lunchEndMin: 780,
  checkoutMin: 1140,
  standardEndCap: 1200,
  standardWorkHours: 600,
};

const SETTINGS_KEY = 'overtime_config';
const THEME_MODE_KEY = 'theme_mode';

interface SettingsRow {
  value: string;
}

type ThemeMode = 'light' | 'dark';

let db: SQLite.SQLiteDatabase | null = null;

async function getDb(): Promise<SQLite.SQLiteDatabase> {
  if (!db) {
    db = await SQLite.openDatabaseAsync('clockin.db');
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS settings (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL
      );
    `);
  }
  return db;
}

function isOvertimeConfig(value: unknown): value is OvertimeConfig {
  if (typeof value !== 'object' || value === null) return false;
  const config = value as Record<keyof OvertimeConfig, unknown>;
  return (
    typeof config.lunchStartMin === 'number'
    && typeof config.lunchEndMin === 'number'
    && typeof config.checkoutMin === 'number'
    && typeof config.standardEndCap === 'number'
    && typeof config.standardWorkHours === 'number'
  );
}

export async function getOvertimeConfig(): Promise<OvertimeConfig> {
  const db = await getDb();
  const row = await db.getFirstAsync<SettingsRow>(
    'SELECT value FROM settings WHERE key = ?',
    SETTINGS_KEY,
  );
  if (!row) return DEFAULT_CONFIG;

  try {
    const parsed: unknown = JSON.parse(row.value);
    return isOvertimeConfig(parsed) ? parsed : DEFAULT_CONFIG;
  } catch {
    return DEFAULT_CONFIG;
  }
}

export async function saveOvertimeConfig(config: OvertimeConfig): Promise<void> {
  const db = await getDb();
  await db.runAsync(
    `INSERT INTO settings (key, value)
     VALUES (?, ?)
     ON CONFLICT(key) DO UPDATE SET
       value = excluded.value`,
    SETTINGS_KEY,
    JSON.stringify(config),
  );
}

export async function getThemeMode(): Promise<ThemeMode> {
  const db = await getDb();
  const row = await db.getFirstAsync<SettingsRow>(
    'SELECT value FROM settings WHERE key = ?',
    THEME_MODE_KEY,
  );

  return row?.value === 'dark' ? 'dark' : 'light';
}

export async function saveThemeMode(mode: ThemeMode): Promise<void> {
  const db = await getDb();
  await db.runAsync(
    `INSERT INTO settings (key, value)
     VALUES (?, ?)
     ON CONFLICT(key) DO UPDATE SET
       value = excluded.value`,
    THEME_MODE_KEY,
    mode,
  );
}
