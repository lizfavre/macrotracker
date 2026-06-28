import Database from "better-sqlite3";
import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { SEED_FOODS } from "./foods.js";

const __dirname = dirname(fileURLToPath(import.meta.url));

// Allow tests / ephemeral runs to use an in-memory database.
const DB_PATH = process.env.MACROTRACKER_DB ?? resolve(__dirname, "../data/macrotracker.db");

function createConnection(): Database.Database {
  if (DB_PATH !== ":memory:") {
    mkdirSync(dirname(DB_PATH), { recursive: true });
  }
  const connection = new Database(DB_PATH);
  connection.pragma("journal_mode = WAL");
  return connection;
}

export const db = createConnection();

export function initDb(): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS foods (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      serving TEXT NOT NULL,
      calories REAL NOT NULL,
      protein REAL NOT NULL,
      carbs REAL NOT NULL,
      fat REAL NOT NULL
    );

    CREATE TABLE IF NOT EXISTS log_entries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      date TEXT NOT NULL,
      name TEXT NOT NULL,
      servings REAL NOT NULL,
      calories REAL NOT NULL,
      protein REAL NOT NULL,
      carbs REAL NOT NULL,
      fat REAL NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE INDEX IF NOT EXISTS idx_log_entries_date ON log_entries(date);
  `);

  seedFoods();
}

function seedFoods(): void {
  const count = (db.prepare("SELECT COUNT(*) AS n FROM foods").get() as { n: number }).n;
  if (count > 0) return;

  const insert = db.prepare(
    "INSERT INTO foods (name, serving, calories, protein, carbs, fat) VALUES (@name, @serving, @calories, @protein, @carbs, @fat)",
  );
  const insertMany = db.transaction((rows: typeof SEED_FOODS) => {
    for (const row of rows) insert.run(row);
  });
  insertMany(SEED_FOODS);
}
