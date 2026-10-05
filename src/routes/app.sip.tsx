import { createFileRoute } from "@tanstack/react-router";
import { Sparkles, Wallet, ShieldCheck, TrendingUp, Loader2 } from "lucide-react";
import { AppShell, StatCard, formatINR } from "@/components/finai/AppShell";
import { useMonthTotals, useStore } from "@/lib/finai-store";
import { recommendSIP } from "@/lib/finai-ai";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { explainSip } from "@/lib/sip-explain.functions";
import { toast } from "sonner";

export const Route = createFileRoute("/app/sip")({
  head: () => ({
    meta: [
      { title: "SIP Recommendation — Fincore AI" },
      { name: "description", content: "Get a personalized SIP amount, allocation, and projected corpus based on your risk profile." },
    ],
  }),
  component: SipPage,
});

const COLORS = ["#3b82f6", "#8b5cf6", "#f59e0b", "#10b981"];

function SipPage() {
  const profile = useStore((s) => s.profile);
  const totals = useMonthTotals();

  if (!profile) {
    return (
      <AppShell title="SIP Recommendation">
        <p className="text-sm text-muted-foreground">Set up your profile first.</p>
      </AppShell>
    );
  }

  const rec = recommendSIP(profile, totals.expense);
  const generate = useServerFn(explainSip);
  const [loading, setLoading] = useState(false);
  const [explanation, setExplanation] = useState<string | null>(null);

  async function onGenerate() {
    setLoading(true);
    try {
      const res = await generate({
        data: {
          name: profile!.name,
          age: profile!.age,
          monthlyIncome: profile!.monthlyIncome,
          monthlyExpense: totals.expense,
          riskAppetite: profile!.riskAppetite,
          investmentDuration: profile!.investmentDuration,
          sipAmount: rec.sipAmount,
          projectedCorpus: rec.projectedCorpus,
          rateAssumed: rec.rateAssumed,
          allocation: rec.allocation,
        },
      });
      setExplanation(res.explanation);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to generate explanation");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AppShell title="SIP Recommendation">
      <div className="space-y-4">
        <div
          className="rounded-2xl p-5 text-primary-foreground"
          style={{ backgroundImage: "var(--gradient-hero)", boxShadow: "var(--shadow-elegant)" }}
        >
          <p className="text-xs opacity-80">Recommended monthly SIP</p>
          <p className="mt-1 text-4xl font-bold">{formatINR(rec.sipAmount)}</p>
          <p className="mt-2 text-xs opacity-85">
            {profile.riskAppetite} risk • {profile.investmentDuration} yrs • ~{rec.rateAssumed}% expected return
          </p>
          <div className="mt-3 flex items-center gap-2 rounded-xl bg-white/10 p-3 ring-1 ring-white/15">
            <TrendingUp className="h-4 w-4" />
            <p className="text-xs">
              Projected corpus: <span className="font-semibold">{formatINR(rec.projectedCorpus)}</span>
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <StatCard label="Emergency fund" value={formatINR(rec.emergencyFund)} hint="6 months of expenses" icon={ShieldCheck} />
          <StatCard label="Monthly savings target" value={formatINR(rec.savingsTarget)} hint="20% of income" icon={Wallet} />
        </div>

        <Card className="rounded-2xl border-border/60">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-base">
              <Sparkles className="h-4 w-4 text-primary" /> Suggested allocation
            </CardTitle>
          </CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height="60%">
              <PieChart>
                <Pie data={rec.allocation} dataKey="value" nameKey="name" innerRadius={45} outerRadius={80} paddingAngle={2}>
                  {rec.allocation.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ background: "var(--popover)", border: "1px solid var(--border)", borderRadius: 12 }}
                  formatter={(v: number) => `${v}%`}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="mt-2 space-y-1.5">
              {rec.allocation.map((a, i) => (
                <div key={a.name} className="flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full" style={{ background: COLORS[i % COLORS.length] }} />
                    {a.name}
                  </span>
                  <span className="font-medium">{a.value}%</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <p className="text-center text-[11px] text-muted-foreground">
          Educational purposes only — not financial advice.
        </p>

        <Card className="rounded-2xl border-border/60">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-base">
              <Sparkles className="h-4 w-4 text-primary" /> AI explanation
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button onClick={onGenerate} disabled={loading} className="w-full">
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Generating…
                </>
              ) : explanation ? (
                "Regenerate explanation"
              ) : (
                "Explain this recommendation with AI"
              )}
            </Button>
            {explanation && (
              <div className="whitespace-pre-wrap text-sm leading-relaxed text-foreground/90">
                {explanation}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}