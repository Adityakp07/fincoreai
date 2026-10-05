import { createFileRoute, Link } from "@tanstack/react-router";
import { Wallet, TrendingDown, TrendingUp, PiggyBank, Sparkles, ArrowRight, Activity } from "lucide-react";
import { AppShell, MoreLinks, StatCard, formatINR } from "@/components/finai/AppShell";
import { useCategoryBreakdown, useMonthTotals, useSixMonthTrend, useStore } from "@/lib/finai-store";
import { financialHealthScore, generateInsights, recommendSIP } from "@/lib/finai-ai";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export const Route = createFileRoute("/app/dashboard")({
  head: () => ({
    meta: [
      { title: "Dashboard — Fincore AI" },
      { name: "description", content: "Your income, expenses, savings, financial health, and AI insights at a glance." },
    ],
  }),
  component: Dashboard,
});

const COLORS = ["#3b82f6", "#8b5cf6", "#06b6d4", "#f59e0b", "#ef4444", "#10b981", "#64748b"];

function Dashboard() {
  const profile = useStore((s) => s.profile);
  const budget = useStore((s) => s.budget);
  const expenses = useStore((s) => s.expenses);
  const incomes = useStore((s) => s.incomes);
  const totals = useMonthTotals();
  const breakdown = useCategoryBreakdown();
  const trend = useSixMonthTrend();

  const now = new Date();
  const lastMonth = expenses.filter((e) => {
    const d = new Date(e.date);
    const t = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    return d.getMonth() === t.getMonth() && d.getFullYear() === t.getFullYear();
  });
  const thisMonth = expenses.filter((e) => {
    const d = new Date(e.date);
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  });

  const insights = generateInsights(thisMonth, lastMonth, totals.income, budget);
  const sip = profile ? recommendSIP(profile, totals.expense) : null;
  const health = financialHealthScore({
    income: totals.income,
    expense: totals.expense,
    budget,
    hasEmergencyFundGoal: true,
  });

  const recent = [
    ...incomes.map((i) => ({ ...i, kind: "income" as const })),
    ...expenses.map((e) => ({ ...e, kind: "expense" as const })),
  ]
    .sort((a, b) => +new Date(b.date) - +new Date(a.date))
    .slice(0, 5);

  const pieData = breakdown.filter((b) => b.amount > 0);

  return (
    <AppShell title="Dashboard">
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <StatCard label="Total Income" value={formatINR(totals.income)} icon={Wallet} gradient />
          <StatCard label="Total Expenses" value={formatINR(totals.expense)} icon={TrendingDown} />
          <StatCard label="Monthly Savings" value={formatINR(totals.savings)} icon={PiggyBank} />
          <StatCard
            label="Recommended SIP"
            value={sip ? formatINR(sip.sipAmount) : "—"}
            hint={profile ? `${profile.riskAppetite} risk` : undefined}
            icon={TrendingUp}
          />
        </div>

        <Card className="rounded-2xl border-border/60">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-base">
              <Activity className="h-4 w-4 text-primary" /> Financial Health Score
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-end justify-between">
              <p className="text-4xl font-bold tracking-tight">
                {health}
                <span className="text-lg text-muted-foreground">/100</span>
              </p>
              <p className="text-xs text-muted-foreground">
                {health >= 75 ? "Excellent" : health >= 55 ? "Good" : health >= 40 ? "Fair" : "Needs work"}
              </p>
            </div>
            <Progress value={health} className="mt-3 h-2" />
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-border/60">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">6-month Trend</CardTitle>
          </CardHeader>
          <CardContent className="h-52 px-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={trend}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="month" stroke="var(--muted-foreground)" fontSize={11} />
                <YAxis stroke="var(--muted-foreground)" fontSize={11} />
                <Tooltip
                  contentStyle={{ background: "var(--popover)", border: "1px solid var(--border)", borderRadius: 12 }}
                />
                <Bar dataKey="income" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                <Bar dataKey="expense" fill="#f59e0b" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {pieData.length > 0 && (
          <Card className="rounded-2xl border-border/60">
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Spending by Category</CardTitle>
            </CardHeader>
            <CardContent className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={pieData} dataKey="amount" nameKey="category" innerRadius={45} outerRadius={80} paddingAngle={2}>
                    {pieData.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ background: "var(--popover)", border: "1px solid var(--border)", borderRadius: 12 }}
                    formatter={(v: number) => formatINR(v)}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="mt-2 flex flex-wrap gap-2">
                {pieData.map((b, i) => (
                  <span key={b.category} className="inline-flex items-center gap-1.5 rounded-full bg-muted px-2 py-1 text-[11px]">
                    <span className="h-2 w-2 rounded-full" style={{ background: COLORS[i % COLORS.length] }} />
                    {b.category}
                  </span>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        <Card className="rounded-2xl border-border/60">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-base">
              <Sparkles className="h-4 w-4 text-primary" /> AI Insights
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {insights.map((i) => (
              <div
                key={i.title}
                className={`rounded-xl border p-3 text-sm ${
                  i.tone === "warn"
                    ? "border-warning/40 bg-warning/10"
                    : i.tone === "good"
                      ? "border-success/40 bg-success/10"
                      : "border-border bg-muted/40"
                }`}
              >
                <p className="font-medium">{i.title}</p>
                <p className="text-muted-foreground">{i.detail}</p>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-border/60">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-base">Recent Transactions</CardTitle>
            <Link to="/app/expenses" className="text-xs text-primary hover:underline">See all</Link>
          </CardHeader>
          <CardContent className="space-y-2">
            {recent.length === 0 ? (
              <p className="text-sm text-muted-foreground">No transactions yet.</p>
            ) : (
              recent.map((t) => (
                <div key={t.id} className="flex items-center justify-between gap-3 rounded-xl bg-muted/40 p-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">
                      {t.kind === "income" ? t.source : `${t.category} • ${t.note || "—"}`}
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      {new Date(t.date).toLocaleDateString()}
                    </p>
                  </div>
                  <p className={`text-sm font-semibold ${t.kind === "income" ? "text-success" : "text-destructive"}`}>
                    {t.kind === "income" ? "+" : "-"}
                    {formatINR(t.amount)}
                  </p>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <div>
          <h2 className="mb-3 flex items-center justify-between text-sm font-semibold">
            More <ArrowRight className="h-4 w-4 text-muted-foreground" />
          </h2>
          <MoreLinks />
        </div>

        <p className="pt-2 text-center text-[11px] text-muted-foreground">
          Investment suggestions are for educational purposes only and are not financial advice.
        </p>
      </div>
    </AppShell>
  );
}