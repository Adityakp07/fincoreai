import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { AppShell, formatINR } from "@/components/finai/AppShell";
import { actions, CATEGORIES, useStore, type Category } from "@/lib/finai-store";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";

export const Route = createFileRoute("/app/expenses")({
  head: () => ({
    meta: [
      { title: "Expenses — Fincore AI" },
      { name: "description", content: "Log and categorize expenses; watch spending by category." },
    ],
  }),
  component: ExpensesPage,
});

function ExpensesPage() {
  const expenses = useStore((s) => s.expenses);
  const [category, setCategory] = useState<Category>("Food");
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [filter, setFilter] = useState<Category | "All">("All");

  const filtered = useMemo(
    () => (filter === "All" ? expenses : expenses.filter((e) => e.category === filter)),
    [expenses, filter],
  );
  const total = filtered.reduce((a, b) => a + b.amount, 0);

  return (
    <AppShell title="Expenses">
      <div className="space-y-4">
        <Card className="rounded-2xl border-border/60">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Filtered total</p>
            <p className="mt-1 text-3xl font-bold">{formatINR(total)}</p>
            <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
              {(["All", ...CATEGORIES] as const).map((c) => (
                <button
                  key={c}
                  onClick={() => setFilter(c)}
                  className={`shrink-0 rounded-full border px-3 py-1 text-xs transition ${
                    filter === c
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-background text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-border/60">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-base">
              <Plus className="h-4 w-4" /> Add expense
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form
              className="space-y-3"
              onSubmit={(e) => {
                e.preventDefault();
                const amt = Number(amount);
                if (!amt || amt <= 0) return toast.error("Enter a valid amount");
                actions.addExpense({
                  category,
                  amount: amt,
                  note: note.trim().slice(0, 80),
                  date: new Date(date).toISOString(),
                });
                setAmount("");
                setNote("");
                toast.success("Expense added");
              }}
            >
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label className="text-xs">Category</Label>
                  <Select value={category} onValueChange={(v: Category) => setCategory(v)}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {CATEGORIES.map((c) => (
                        <SelectItem key={c} value={c}>{c}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">Amount (₹)</Label>
                  <Input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} min={0} />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Note</Label>
                <Input value={note} onChange={(e) => setNote(e.target.value)} maxLength={80} placeholder="Optional" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Date</Label>
                <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
              </div>
              <Button type="submit" className="w-full rounded-2xl">Add expense</Button>
            </form>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-border/60">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Transactions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {filtered.length === 0 ? (
              <p className="text-sm text-muted-foreground">No expenses match.</p>
            ) : (
              filtered.map((e) => (
                <div key={e.id} className="flex items-center justify-between gap-3 rounded-xl bg-muted/40 p-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">
                      {e.category} <span className="text-muted-foreground">• {e.note || "—"}</span>
                    </p>
                    <p className="text-[11px] text-muted-foreground">{new Date(e.date).toLocaleDateString()}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-semibold text-destructive">-{formatINR(e.amount)}</p>
                    <Button variant="ghost" size="icon" onClick={() => actions.deleteExpense(e.id)} aria-label="Delete">
                      <Trash2 className="h-4 w-4 text-muted-foreground" />
                    </Button>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}