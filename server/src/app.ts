import cors from "cors";
import express, { type Request, type Response } from "express";
import { db, initDb } from "./db.js";

export const DAILY_GOALS = {
  calories: 2000,
  protein: 150,
  carbs: 200,
  fat: 65,
};

export interface FoodRow {
  id: number;
  name: string;
  serving: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

export interface LogRow {
  id: number;
  date: string;
  name: string;
  servings: number;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  created_at: string;
}

function round(value: number): number {
  return Math.round(value * 10) / 10;
}

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

export function createApp() {
  initDb();

  const app = express();
  app.use(cors());
  app.use(express.json());

  app.get("/api/health", (_req: Request, res: Response) => {
    res.json({ status: "ok" });
  });

  // Search the food database.
  app.get("/api/foods", (req: Request, res: Response) => {
    const q = String(req.query.q ?? "").trim().toLowerCase();
    const rows = db.prepare("SELECT * FROM foods ORDER BY name").all() as FoodRow[];
    const filtered = q ? rows.filter((f) => f.name.toLowerCase().includes(q)) : rows;
    res.json(filtered);
  });

  // List log entries for a given day (defaults to today).
  app.get("/api/log", (req: Request, res: Response) => {
    const date = String(req.query.date ?? todayIso());
    const rows = db
      .prepare("SELECT * FROM log_entries WHERE date = ? ORDER BY created_at DESC, id DESC")
      .all(date) as LogRow[];
    res.json(rows);
  });

  // Add a log entry. Either reference a food by id (macros scaled by servings)
  // or provide custom macros directly.
  app.post("/api/log", (req: Request, res: Response) => {
    const body = req.body ?? {};
    const date = typeof body.date === "string" && body.date ? body.date : todayIso();
    const servings = Number(body.servings ?? 1);

    if (!Number.isFinite(servings) || servings <= 0) {
      return res.status(400).json({ error: "servings must be a positive number" });
    }

    let name: string;
    let calories: number;
    let protein: number;
    let carbs: number;
    let fat: number;

    if (body.foodId != null) {
      const food = db.prepare("SELECT * FROM foods WHERE id = ?").get(Number(body.foodId)) as
        | FoodRow
        | undefined;
      if (!food) {
        return res.status(404).json({ error: "food not found" });
      }
      name = food.name;
      calories = round(food.calories * servings);
      protein = round(food.protein * servings);
      carbs = round(food.carbs * servings);
      fat = round(food.fat * servings);
    } else {
      name = String(body.name ?? "").trim();
      if (!name) {
        return res.status(400).json({ error: "name or foodId is required" });
      }
      calories = round(Number(body.calories ?? 0));
      protein = round(Number(body.protein ?? 0));
      carbs = round(Number(body.carbs ?? 0));
      fat = round(Number(body.fat ?? 0));
    }

    const info = db
      .prepare(
        `INSERT INTO log_entries (date, name, servings, calories, protein, carbs, fat)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
      )
      .run(date, name, servings, calories, protein, carbs, fat);

    const created = db
      .prepare("SELECT * FROM log_entries WHERE id = ?")
      .get(info.lastInsertRowid) as LogRow;
    res.status(201).json(created);
  });

  // Delete a log entry.
  app.delete("/api/log/:id", (req: Request, res: Response) => {
    const info = db.prepare("DELETE FROM log_entries WHERE id = ?").run(Number(req.params.id));
    if (info.changes === 0) {
      return res.status(404).json({ error: "entry not found" });
    }
    res.status(204).end();
  });

  // Macro summary + goal progress for a given day.
  app.get("/api/summary", (req: Request, res: Response) => {
    const date = String(req.query.date ?? todayIso());
    const totals = db
      .prepare(
        `SELECT
           COALESCE(SUM(calories), 0) AS calories,
           COALESCE(SUM(protein), 0) AS protein,
           COALESCE(SUM(carbs), 0) AS carbs,
           COALESCE(SUM(fat), 0) AS fat,
           COUNT(*) AS entries
         FROM log_entries WHERE date = ?`,
      )
      .get(date) as {
      calories: number;
      protein: number;
      carbs: number;
      fat: number;
      entries: number;
    };

    res.json({
      date,
      goals: DAILY_GOALS,
      totals: {
        calories: round(totals.calories),
        protein: round(totals.protein),
        carbs: round(totals.carbs),
        fat: round(totals.fat),
      },
      remaining: {
        calories: round(DAILY_GOALS.calories - totals.calories),
        protein: round(DAILY_GOALS.protein - totals.protein),
        carbs: round(DAILY_GOALS.carbs - totals.carbs),
        fat: round(DAILY_GOALS.fat - totals.fat),
      },
      entries: totals.entries,
    });
  });

  return app;
}
