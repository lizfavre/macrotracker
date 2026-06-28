import { beforeAll, describe, expect, it } from "vitest";
import request from "supertest";
import type { Express } from "express";

let app: Express;

beforeAll(async () => {
  // Use an isolated in-memory database for the test run.
  process.env.MACROTRACKER_DB = ":memory:";
  const mod = await import("./app.js");
  app = mod.createApp();
});

describe("macrotracker API", () => {
  it("reports health", async () => {
    const res = await request(app).get("/api/health");
    expect(res.status).toBe(200);
    expect(res.body.status).toBe("ok");
  });

  it("seeds the food database", async () => {
    const res = await request(app).get("/api/foods");
    expect(res.status).toBe(200);
    expect(res.body.length).toBeGreaterThan(0);
  });

  it("filters foods by query", async () => {
    const res = await request(app).get("/api/foods?q=chicken");
    expect(res.status).toBe(200);
    expect(res.body.every((f: { name: string }) => f.name.toLowerCase().includes("chicken"))).toBe(
      true,
    );
  });

  it("logs a food by id and scales macros by servings", async () => {
    const foods = await request(app).get("/api/foods?q=chicken");
    const chicken = foods.body[0];

    const res = await request(app)
      .post("/api/log")
      .send({ foodId: chicken.id, servings: 2, date: "2026-01-01" });

    expect(res.status).toBe(201);
    expect(res.body.name).toBe(chicken.name);
    expect(res.body.calories).toBeCloseTo(chicken.calories * 2, 1);
    expect(res.body.protein).toBeCloseTo(chicken.protein * 2, 1);
  });

  it("computes a daily macro summary", async () => {
    const res = await request(app).get("/api/summary?date=2026-01-01");
    expect(res.status).toBe(200);
    expect(res.body.totals.calories).toBeGreaterThan(0);
    expect(res.body.goals.calories).toBe(2000);
    expect(res.body.remaining.calories).toBe(
      Math.round((res.body.goals.calories - res.body.totals.calories) * 10) / 10,
    );
  });

  it("rejects invalid servings", async () => {
    const res = await request(app).post("/api/log").send({ name: "Soda", servings: 0 });
    expect(res.status).toBe(400);
  });

  it("deletes a log entry", async () => {
    const created = await request(app)
      .post("/api/log")
      .send({ name: "Snack", servings: 1, calories: 100, protein: 1, carbs: 20, fat: 2, date: "2026-02-02" });
    const id = created.body.id;

    const del = await request(app).delete(`/api/log/${id}`);
    expect(del.status).toBe(204);

    const after = await request(app).get("/api/log?date=2026-02-02");
    expect(after.body.find((e: { id: number }) => e.id === id)).toBeUndefined();
  });
});
