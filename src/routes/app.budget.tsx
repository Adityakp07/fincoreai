import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { AlertTriangle, Target } from "lucide-react";
import { AppShell, formatINR } from "@/components/finai/AppShell";
import { actions, CATEGORIES, useCategoryBreakdown, useMonthTotals, useStore } from "@/lib/finai-store";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { toast } from "sonner";

export const Route = createFileRoute("/app/budget")({
  head: () => ({
    meta: [
      { title: "Budget Planner — Fincore AI" },
      { name: "description", content: "Set monthly budgets and monitor utilization by category." },
    ],
  }),
  component: BudgetPage,
});

function BudgetPage() {
  const budget = useStore((s) => s.budget);
  const categoryBudgets = useStore((s) => s.categoryBudgets);
  const totals = useMonthTotals();
  const breakdown = useCategoryBreakdown();
  const [draft, setDraft] = useState(String(budget || ""));
  const util = budget > 0 ? Math.min((totals.expense / budget) * 100, 200) : 0;
  const over = budget > 0 && totals.expense > budget;

  useEffect(() => {
    if (over) toast.warning(`You're over budget by ${formatINR(totals.expense - budget)}`);
  }, [over, totals.expense, budget]);

  return (
    <AppShell title="Budget Planner">
      <div className="space-y-4">
        <Card className="rounded-2xl border-border/60">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-base">
              <Target className="h-4 w-4 text-primary" /> Monthly budget
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex gap-2">
              <Input
                type="number"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="₹ e.g. 30000"
              />
              <Button
                onClick={() => {
                  const v = Number(draft);
                  if (!v || v < 0) return toast.error("Enter a valid budget");
                  actions.setBudget(v);
                  toast.success("Budget saved");
                }}
              >
                Save
              </Button>
            </div>
            {budget > 0 && (
              <>
                <div className="flex items-baseline justify-between">
                  <p className="text-sm text-muted-foreground">
                    Spent {formatINR(totals.expense)} of {formatINR(budget)}
                  </p>
                  <p className={`text-sm font-semibold ${over ? "text-destructive" : "text-primary"}`}>
                    {util.toFixed(0)}%
                  </p>
                </div>
                <Progress value={Math.min(util, 100)} className="h-2" />
                {over && (
                  <div className="flex items-start gap-2 rounded-xl border border-destructive/40 bg-destructive/10 p-3 text-sm">
                    <AlertTriangle className="mt-0.5 h-4 w-4 text-destructive" />
                    <p>
                      You've exceeded your monthly budget by{" "}
                      <span className="font-semibold">{formatINR(totals.expense - budget)}</span>.
                    </p>
                  </div>
                )}
              </>
            )}
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-border/60">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">By category</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {CATEGORIES.map((c) => {
              const spent = breakdown.find((b) => b.category === c)?.amount ?? 0;
              const b = categoryBudgets[c] ?? 0;
              const pct = b > 0 ? Math.min((spent / b) * 100, 200) : 0;
              return (
                <div key={c} className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium">{c}</p>
                    <p className="text-xs text-muted-foreground">
                      {formatINR(spent)}
                      {b > 0 ? ` / ${formatINR(b)}` : ""}
                    </p>
                  </div>
                  <Input
                    type="number"
                    defaultValue={b || ""}
                    onBlur={(e) => {
                      const v = Number(e.target.value);
                      if (v >= 0) actions.setCategoryBudget(c, v);
                    }}
                    placeholder="Set budget"
                    className="h-9"
                  />
                  {b > 0 && <Progress value={Math.min(pct, 100)} className="h-1.5" />}
                </div>
              );
            })}
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}