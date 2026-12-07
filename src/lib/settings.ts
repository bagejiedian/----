import { getDb } from "./db";
import { DEFAULT_SETTINGS, SETTING_KEYS } from "./defaults";
import type { SiteSettings } from "./types";

export function readSettings(): SiteSettings {
  const rows = getDb()
    .prepare("SELECT key, value FROM settings")
    .all() as Array<{ key: string; value: string }>;
  const settings = { ...DEFAULT_SETTINGS };
  for (const row of rows) {
    if (row.key in settings) {
      (settings as Record<string, string>)[row.key] = row.value;
    }
  }
  return settings;
}

export function updateSettings(patch: Partial<SiteSettings>): SiteSettings {
  const db = getDb();
  const stmt = db.prepare(
    `INSERT INTO settings (key, value) VALUES (?, ?)
     ON CONFLICT(key) DO UPDATE SET value = excluded.value`
  );
  for (const key of SETTING_KEYS) {
    if (typeof patch[key] === "string") {
      stmt.run(key, patch[key]);
    }
  }
  return readSettings();
}

export function numericSetting(value: string, fallback: number): number {
  const num = Number(value);
  return Number.isFinite(num) && num > 0 ? Math.floor(num) : fallback;
}
