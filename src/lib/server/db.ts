import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

interface SqliteStatement {
  run: (...params: unknown[]) => { changes: number; lastInsertRowid: number | bigint };
  get: (...params: unknown[]) => Record<string, unknown> | undefined;
  all: (...params: unknown[]) => Record<string, unknown>[];
}

interface SqliteDatabase {
  exec: (sql: string) => void;
  prepare: (sql: string) => SqliteStatement;
}

const globalForDb = globalThis as unknown as { __cvoraDb?: SqliteDatabase };

export function getDataDir(): string {
  const dir = path.join(process.cwd(), "data");
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  return dir;
}

export function getDb(): SqliteDatabase {
  if (globalForDb.__cvoraDb) {
    return globalForDb.__cvoraDb;
  }
  const getBuiltin = (process as unknown as {
    getBuiltinModule?: (id: string) => { DatabaseSync?: new (filename: string) => SqliteDatabase };
  }).getBuiltinModule;
  const builtinName = ["node", "sqlite"].join(":");
  const sqliteMod =
    getBuiltin?.(builtinName) ??
    (createRequire(path.join(process.cwd(), "package.json"))(builtinName) as {
      DatabaseSync: new (filename: string) => SqliteDatabase;
    });
  const DatabaseSync = sqliteMod.DatabaseSync!;
  const dbPath = path.join(getDataDir(), "cvora.sqlite");
  const db = new DatabaseSync(dbPath);
  db.exec(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS cvs (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      title TEXT NOT NULL,
      data_json TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
    );
    CREATE INDEX IF NOT EXISTS idx_cvs_user_updated ON cvs(user_id, updated_at DESC);
  `);
  globalForDb.__cvoraDb = db;
  return db;
}
