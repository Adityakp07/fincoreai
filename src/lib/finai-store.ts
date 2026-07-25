import { useCallback, useRef, useSyncExternalStore } from "react";

export type Category =
  | "Food"
  | "Travel"
  | "Shopping"
  | "Bills"
  | "Entertainment"
  | "Healthcare"
  | "Others";

export const CATEGORIES: Category[] = [
  "Food",
  "Travel",
  "Shopping",
  "Bills",
  "Entertainment",
  "Healthcare",
  "Others",
];

export type RiskLevel = "Low" | "Medium" | "High";

export interface UserProfile {
  name: string;
  email: string;
  age: number;
  occupation: string;
  monthlyIncome: number;
  riskAppetite: RiskLevel;
  investmentDuration: number; // years
  financialGoal: string;
}

export interface IncomeEntry {
  id: string;
  amount: number;
  source: string;
  date: string; // ISO
}

export interface ExpenseEntry {
  id: string;
  amount: number;
  category: Category;
  note: string;
  date: string; // ISO
}

export interface State {
  authed: boolean;
  profile: UserProfile | null;
  incomes: IncomeEntry[];
  expenses: ExpenseEntry[];
  budget: number; // monthly total budget
  categoryBudgets: Partial<Record<Category, number>>;
  theme: "light" | "dark";
}

const KEY = "finai:v1";

const initialState: State = {
  authed: false,
  profile: null,
  incomes: [],
  expenses: [],
  budget: 0,
  categoryBudgets: {},
  theme: "light",
};

function seedDemo(profile: UserProfile): Partial<State> {
  const now = new Date();
  const y = now.getFullYear();
  const m = now.getMonth();
  const mk = (d: number) => new Date(y, m, d).toISOString();
  const rid = () => Math.random().toString(36).slice(2, 10);
  const incomes: IncomeEntry[] = [
    { id: rid(), amount: profile.monthlyIncome, source: "Salary", date: mk(1) },
    { id: rid(), amount: 3500, source: "Freelance", date: mk(12) },
  ];
  const expenses: ExpenseEntry[] = [
    { id: rid(), amount: 4200, category: "Food", note: "Groceries", date: mk(3) },
    { id: rid(), amount: 1800, category: "Food", note: "Dining out", date: mk(9) },
    { id: rid(), amount: 2500, category: "Travel", note: "Cab & fuel", date: mk(5) },
    { id: rid(), amount: 3200, category: "Shopping", note: "Apparel", date: mk(7) },
    { id: rid(), amount: 4500, category: "Bills", note: "Rent share", date: mk(2) },
    { id: rid(), amount: 1200, category: "Bills", note: "Internet", date: mk(4) },
    { id: rid(), amount: 900, category: "Entertainment", note: "Movies", date: mk(11) },
    { id: rid(), amount: 1500, category: "Entertainment", note: "Concert", date: mk(15) },
    { id: rid(), amount: 800, category: "Healthcare", note: "Pharmacy", date: mk(6) },
    { id: rid(), amount: 600, category: "Others", note: "Misc", date: mk(10) },
  ];
  return {
    incomes,
    expenses,
    budget: Math.round(profile.monthlyIncome * 0.6),
  };
}

function readStorage(): State {
  if (typeof window === "undefined") return initialState;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return initialState;
    return { ...initialState, ...JSON.parse(raw) };
  } catch {
    return initialState;
  }
}

let state: State = initialState;
let hydrated = false;
const listeners = new Set<() => void>();

function hydrate() {
  if (hydrated || typeof window === "undefined") return;
  state = readStorage();
  hydrated = true;
  if (state.theme === "dark") document.documentElement.classList.add("dark");
}

function persist() {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(KEY, JSON.stringify(state));
}

function setState(patch: Partial<State> | ((s: State) => Partial<State>)) {
  const next = typeof patch === "function" ? patch(state) : patch;
  state = { ...state, ...next };
  persist();
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

function getSnapshot() {
  return state;
}
function getServerSnapshot() {
  return initialState;
}

export function useStore<T>(selector: (s: State) => T): T {
  if (typeof window !== "undefined") hydrate();
  const lastState = useRef<State | null>(null);
  const lastResult = useRef<T>(undefined as unknown as T);
  const getCached = (s: State) => {
    if (lastState.current === s) return lastResult.current;
    const next = selector(s);
    const prev = lastResult.current;
    if (
      prev !== undefined &&
      typeof next === "object" &&
      next !== null &&
      typeof prev === "object" &&
      prev !== null
    ) {
      const a = next as Record<string, unknown>;
      const b = prev as Record<string, unknown>;
      const ak = Object.keys(a);
      const bk = Object.keys(b);
      if (ak.length === bk.length && ak.every((k) => Object.is(a[k], b[k]))) {
        lastState.current = s;
        return prev;
      }
      if (Array.isArray(next) && Array.isArray(prev) && next.length === prev.length && next.every((v, i) => Object.is(v, (prev as unknown[])[i]))) {
        lastState.current = s;
        return prev;
      }
    }
    lastState.current = s;
    lastResult.current = next;
    return next;
  };
  return useSyncExternalStore(subscribe, () => getCached(state), () => getCached(initialState));
}

export const actions = {
  login(profile: UserProfile) {
    const seed = seedDemo(profile);
    setState({ authed: true, profile, ...seed });
  },
  register(profile: UserProfile) {
    const seed = seedDemo(profile);
    setState({ authed: true, profile, ...seed });
  },
  logout() {
    setState({ ...initialState, theme: state.theme });
  },
  updateProfile(patch: Partial<UserProfile>) {
    if (!state.profile) return;
    setState({ profile: { ...state.profile, ...patch } });
  },
  addIncome(e: Omit<IncomeEntry, "id">) {
    setState((s) => ({ incomes: [{ ...e, id: crypto.randomUUID() }, ...s.incomes] }));
  },
  updateIncome(id: string, patch: Partial<IncomeEntry>) {
    setState((s) => ({ incomes: s.incomes.map((i) => (i.id === id ? { ...i, ...patch } : i)) }));
  },
  deleteIncome(id: string) {
    setState((s) => ({ incomes: s.incomes.filter((i) => i.id !== id) }));
  },
  addExpense(e: Omit<ExpenseEntry, "id">) {
    setState((s) => ({ expenses: [{ ...e, id: crypto.randomUUID() }, ...s.expenses] }));
  },
  updateExpense(id: string, patch: Partial<ExpenseEntry>) {
    setState((s) => ({ expenses: s.expenses.map((x) => (x.id === id ? { ...x, ...patch } : x)) }));
  },
  deleteExpense(id: string) {
    setState((s) => ({ expenses: s.expenses.filter((x) => x.id !== id) }));
  },
  setBudget(v: number) {
    setState({ budget: v });
  },
  setCategoryBudget(c: Category, v: number) {
    setState((s) => ({ categoryBudgets: { ...s.categoryBudgets, [c]: v } }));
  },
  toggleTheme() {
    const t = state.theme === "dark" ? "light" : "dark";
    if (typeof document !== "undefined") document.documentElement.classList.toggle("dark", t === "dark");
    setState({ theme: t });
  },
};

// ---------- derived selectors ----------

function sameMonth(iso: string) {
  const d = new Date(iso);
  const now = new Date();
  return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
}
function sameMonthOffset(iso: string, offset: number) {
  const d = new Date(iso);
  const now = new Date();
  const t = new Date(now.getFullYear(), now.getMonth() + offset, 1);
  return d.getMonth() === t.getMonth() && d.getFullYear() === t.getFullYear();
}

export function useMonthTotals() {
  return useStore((s) => {
    const income = s.incomes.filter((i) => sameMonth(i.date)).reduce((a, b) => a + b.amount, 0);
    const expense = s.expenses.filter((e) => sameMonth(e.date)).reduce((a, b) => a + b.amount, 0);
    return { income, expense, savings: income - expense };
  });
}

export function useCategoryBreakdown() {
  return useStore((s) => {
    const byCat = new Map<Category, number>();
    s.expenses.filter((e) => sameMonth(e.date)).forEach((e) => {
      byCat.set(e.category, (byCat.get(e.category) ?? 0) + e.amount);
    });
    return CATEGORIES.map((c) => ({ category: c, amount: byCat.get(c) ?? 0 }));
  });
}

export function useSixMonthTrend() {
  return useStore((s) => {
    const out: { month: string; income: number; expense: number }[] = [];
    for (let offset = -5; offset <= 0; offset++) {
      const t = new Date();
      t.setMonth(t.getMonth() + offset);
      const label = t.toLocaleString("en-US", { month: "short" });
      const income = s.incomes.filter((i) => sameMonthOffset(i.date, offset)).reduce((a, b) => a + b.amount, 0);
      const expense = s.expenses.filter((e) => sameMonthOffset(e.date, offset)).reduce((a, b) => a + b.amount, 0);
      out.push({ month: label, income, expense });
    }
    return out;
  });
}

export function useHydrated() {
  const val = useSyncExternalStore(
    useCallback((l: () => void) => {
      const id = setTimeout(l, 0);
      return () => clearTimeout(id);
    }, []),
    () => (typeof window !== "undefined" ? true : false),
    () => false,
  );
  return val;
}