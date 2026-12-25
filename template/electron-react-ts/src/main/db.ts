import Database from 'better-sqlite3';
import { app } from 'electron';
import { join } from 'node:path';

export function openDb() {
  const db = new Database(join(app.getPath('userData'), 'app.db'));
  db.exec('CREATE TABLE IF NOT EXISTS notes (id INTEGER PRIMARY KEY, text TEXT NOT NULL)');
  return db;
}
