export interface Food {
  id: number;
  name: string;
  serving: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

export interface LogEntry {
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

export interface MacroValues {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

export interface Summary {
  date: string;
  goals: MacroValues;
  totals: MacroValues;
  remaining: MacroValues;
  entries: number;
}

async function asJson<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const message = await res.text().catch(() => res.statusText);
    throw new Error(message || `Request failed (${res.status})`);
  }
  return res.json() as Promise<T>;
}

export function searchFoods(q: string): Promise<Food[]> {
  return fetch(`/api/foods?q=${encodeURIComponent(q)}`).then((r) => asJson<Food[]>(r));
}

export function getLog(date: string): Promise<LogEntry[]> {
  return fetch(`/api/log?date=${encodeURIComponent(date)}`).then((r) => asJson<LogEntry[]>(r));
}

export function getSummary(date: string): Promise<Summary> {
  return fetch(`/api/summary?date=${encodeURIComponent(date)}`).then((r) => asJson<Summary>(r));
}

export interface NewEntry {
  foodId?: number;
  name?: string;
  servings: number;
  date: string;
  calories?: number;
  protein?: number;
  carbs?: number;
  fat?: number;
}

export function addEntry(entry: NewEntry): Promise<LogEntry> {
  return fetch("/api/log", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(entry),
  }).then((r) => asJson<LogEntry>(r));
}

export function deleteEntry(id: number): Promise<void> {
  return fetch(`/api/log/${id}`, { method: "DELETE" }).then((res) => {
    if (!res.ok && res.status !== 204) {
      throw new Error(`Failed to delete entry (${res.status})`);
    }
  });
}
