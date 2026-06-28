import { useCallback, useEffect, useMemo, useState } from "react";
import {
  addEntry,
  deleteEntry,
  getLog,
  getSummary,
  searchFoods,
  type Food,
  type LogEntry,
  type MacroValues,
  type Summary,
} from "./api";

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

const MACRO_META: { key: keyof MacroValues; label: string; unit: string; color: string }[] = [
  { key: "calories", label: "Calories", unit: "kcal", color: "#f97316" },
  { key: "protein", label: "Protein", unit: "g", color: "#22c55e" },
  { key: "carbs", label: "Carbs", unit: "g", color: "#38bdf8" },
  { key: "fat", label: "Fat", unit: "g", color: "#a78bfa" },
];

export default function App() {
  const [date, setDate] = useState<string>(todayIso());
  const [summary, setSummary] = useState<Summary | null>(null);
  const [entries, setEntries] = useState<LogEntry[]>([]);
  const [query, setQuery] = useState("");
  const [foods, setFoods] = useState<Food[]>([]);
  const [selectedFood, setSelectedFood] = useState<Food | null>(null);
  const [servings, setServings] = useState("1");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const refresh = useCallback(async () => {
    try {
      const [s, l] = await Promise.all([getSummary(date), getLog(date)]);
      setSummary(s);
      setEntries(l);
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load data");
    }
  }, [date]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  useEffect(() => {
    let active = true;
    searchFoods(query)
      .then((f) => {
        if (active) setFoods(f);
      })
      .catch(() => {
        /* search failures are non-critical */
      });
    return () => {
      active = false;
    };
  }, [query]);

  const previewMacros = useMemo(() => {
    if (!selectedFood) return null;
    const n = Number(servings);
    const mult = Number.isFinite(n) && n > 0 ? n : 0;
    return {
      calories: Math.round(selectedFood.calories * mult * 10) / 10,
      protein: Math.round(selectedFood.protein * mult * 10) / 10,
      carbs: Math.round(selectedFood.carbs * mult * 10) / 10,
      fat: Math.round(selectedFood.fat * mult * 10) / 10,
    };
  }, [selectedFood, servings]);

  async function handleAdd() {
    if (!selectedFood) {
      setError("Pick a food to log first.");
      return;
    }
    const n = Number(servings);
    if (!Number.isFinite(n) || n <= 0) {
      setError("Servings must be a positive number.");
      return;
    }
    setLoading(true);
    try {
      await addEntry({ foodId: selectedFood.id, servings: n, date });
      setSelectedFood(null);
      setServings("1");
      setQuery("");
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to add entry");
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(id: number) {
    try {
      await deleteEntry(id);
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to delete entry");
    }
  }

  return (
    <div className="page">
      <header className="header">
        <div>
          <h1>
            macro<span>tracker</span>
          </h1>
          <p className="tagline">Food logging with macro reporting</p>
        </div>
        <label className="date-picker">
          <span>Day</span>
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </label>
      </header>

      {error && <div className="banner error">{error}</div>}

      <section className="macros">
        {MACRO_META.map((m) => {
          const total = summary?.totals[m.key] ?? 0;
          const goal = summary?.goals[m.key] ?? 0;
          const pct = goal > 0 ? Math.min(100, Math.round((total / goal) * 100)) : 0;
          const remaining = summary?.remaining[m.key] ?? 0;
          return (
            <article className="macro-card" key={m.key}>
              <div className="macro-top">
                <span className="macro-label">{m.label}</span>
                <span className="macro-pct" style={{ color: m.color }}>
                  {pct}%
                </span>
              </div>
              <div className="macro-value">
                {total}
                <span className="macro-unit"> / {goal} {m.unit}</span>
              </div>
              <div className="bar">
                <div className="bar-fill" style={{ width: `${pct}%`, background: m.color }} />
              </div>
              <div className="macro-remaining">
                {remaining >= 0 ? `${remaining} ${m.unit} left` : `${Math.abs(remaining)} ${m.unit} over`}
              </div>
            </article>
          );
        })}
      </section>

      <div className="grid">
        <section className="panel">
          <h2>Log a food</h2>
          <input
            className="search"
            type="text"
            placeholder="Search foods (e.g. chicken, rice, banana)…"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedFood(null);
            }}
          />
          <ul className="food-list">
            {foods.map((f) => (
              <li
                key={f.id}
                className={selectedFood?.id === f.id ? "food selected" : "food"}
                onClick={() => setSelectedFood(f)}
              >
                <div className="food-name">{f.name}</div>
                <div className="food-meta">
                  {f.serving} · {f.calories} kcal · P{f.protein} C{f.carbs} F{f.fat}
                </div>
              </li>
            ))}
            {foods.length === 0 && <li className="empty">No foods match “{query}”.</li>}
          </ul>

          <div className="add-row">
            <label>
              Servings
              <input
                type="number"
                min="0.25"
                step="0.25"
                value={servings}
                onChange={(e) => setServings(e.target.value)}
              />
            </label>
            <button className="primary" onClick={handleAdd} disabled={loading || !selectedFood}>
              {loading ? "Adding…" : "Add to log"}
            </button>
          </div>
          {previewMacros && (
            <div className="preview">
              Adds <strong>{previewMacros.calories} kcal</strong> · P{previewMacros.protein} · C
              {previewMacros.carbs} · F{previewMacros.fat}
            </div>
          )}
        </section>

        <section className="panel">
          <h2>
            Today&apos;s log <span className="count">{entries.length}</span>
          </h2>
          {entries.length === 0 ? (
            <p className="empty">Nothing logged yet. Search for a food and add it.</p>
          ) : (
            <ul className="entry-list">
              {entries.map((e) => (
                <li className="entry" key={e.id}>
                  <div>
                    <div className="entry-name">{e.name}</div>
                    <div className="entry-meta">
                      {e.servings}× · {e.calories} kcal · P{e.protein} C{e.carbs} F{e.fat}
                    </div>
                  </div>
                  <button
                    className="delete"
                    onClick={() => handleDelete(e.id)}
                    aria-label={`Delete ${e.name}`}
                  >
                    ✕
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
