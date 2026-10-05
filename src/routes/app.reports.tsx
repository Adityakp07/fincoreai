import { createFileRoute } from "@tanstack/react-router";
import { Download, FileBarChart2 } from "lucide-react";
import { AppShell, formatINR } from "@/components/finai/AppShell";
import { useCategoryBreakdown, useMonthTotals, useStore } from "@/lib/finai-store";
import { financialHealthScore, generateInsights, recommendSIP } from "@/lib/finai-ai";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/app/reports")({
  head: () => ({
    meta: [
      { title: "Reports — Fincore AI" },
      { name: "description", content: "Generate and export monthly financial reports as PDF." },
    ],
  }),
  component: ReportsPage,
});

function ReportsPage() {
  const profile = useStore((s) => s.profile);
  const expenses = useStore((s) => s.expenses);
  const budget = useStore((s) => s.budget);
  const totals = useMonthTotals();
  const breakdown = useCategoryBreakdown().filter((b) => b.amount > 0);
  const now = new Date();
  const thisMonth = expenses.filter((e) => {
    const d = new Date(e.date);
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  });
  const lastMonth = expenses.filter((e) => {
    const d = new Date(e.date);
    const t = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    return d.getMonth() === t.getMonth() && d.getFullYear() === t.getFullYear();
  });
  const insights = generateInsights(thisMonth, lastMonth, totals.income, budget);
  const sip = profile ? recommendSIP(profile, totals.expense) : null;
  const health = financialHealthScore({
    income: totals.income,
    expense: totals.expense,
    budget,
    hasEmergencyFundGoal: true,
  });
  const monthLabel = now.toLocaleString("en-US", { month: "long", year: "numeric" });

  return (
    <AppShell
      title="Reports"
      right={
        <Button size="sm" variant="secondary" className="gap-1.5" onClick={() => window.print()}>
          <Download className="h-3.5 w-3.5" /> PDF
        </Button>
      }
    >
      <div id="finai-report" className="space-y-4">
        <div className="flex items-center gap-3 rounded-2xl border border-border/60 bg-card p-4">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-primary/10 text-primary">
            <FileBarChart2 className="h-5 w-5" />
          </span>
          <div>
            <p className="text-xs text-muted-foreground">Monthly report</p>
            <p className="text-lg font-semibold">{monthLabel}</p>
            <p className="text-[11px] text-muted-foreground">{profile?.name}</p>
          </div>
        </div>

        <Card className="rounded-2xl">
          <CardHeader className="pb-2"><CardTitle className="text-base">Summary</CardTitle></CardHeader>
          <CardContent className="grid grid-cols-2 gap-3 text-sm">
            <Row label="Income" value={formatINR(totals.income)} />
            <Row label="Expenses" value={formatINR(totals.expense)} />
            <Row label="Savings" value={formatINR(totals.savings)} />
            <Row label="Budget" value={budget ? formatINR(budget) : "—"} />
            <Row label="Health Score" value={`${health}/100`} />
            <Row label="Recommended SIP" value={sip ? formatINR(sip.sipAmount) : "—"} />
          </CardContent>
        </Card>

        <Card className="rounded-2xl">
          <CardHeader className="pb-2"><CardTitle className="text-base">Spending by category</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            {breakdown.length === 0 ? (
              <p className="text-sm text-muted-foreground">No spending this month.</p>
            ) : (
              breakdown.map((b) => (
                <div key={b.category} className="flex items-center justify-between text-sm">
                  <span>{b.category}</span>
                  <span className="font-medium">{formatINR(b.amount)}</span>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card className="rounded-2xl">
          <CardHeader className="pb-2"><CardTitle className="text-base">AI insights</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            {insights.map((i) => (
              <div key={i.title} className="rounded-xl border border-border p-3 text-sm">
                <p className="font-medium">{i.title}</p>
                <p className="text-muted-foreground">{i.detail}</p>
              </div>
            ))}
          </CardContent>
        </Card>

        <p className="text-center text-[11px] text-muted-foreground">
          Educational purposes only — not financial advice.
        </p>
      </div>
    </AppShell>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between rounded-xl bg-muted/40 p-2.5">
      <span className="text-xs text-muted-foreground">{label}</span>
      <span className="text-sm font-semibold">{value}</span>
    </div>
  );
}