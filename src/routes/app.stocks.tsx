import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { LineChart as LineIcon } from "lucide-react";
import { AppShell } from "@/components/finai/AppShell";
import { useStore, type RiskLevel } from "@/lib/finai-store";
import { recommendStocks } from "@/lib/finai-ai";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const Route = createFileRoute("/app/stocks")({
  head: () => ({
    meta: [
      { title: "Stock Suggestions — Fincore AI" },
      { name: "description", content: "AI-curated stock and fund ideas grouped by risk category." },
    ],
  }),
  component: StocksPage,
});

function StocksPage() {
  const profile = useStore((s) => s.profile);
  const [risk, setRisk] = useState<RiskLevel>(profile?.riskAppetite ?? "Medium");
  const list = recommendStocks(risk);

  return (
    <AppShell title="Stock Suggestions">
      <div className="space-y-4">
        <div className="flex gap-2">
          {(["Low", "Medium", "High"] as RiskLevel[]).map((r) => (
            <button
              key={r}
              onClick={() => setRisk(r)}
              className={`flex-1 rounded-2xl border px-3 py-2 text-sm font-medium transition ${
                risk === r
                  ? "border-primary bg-primary text-primary-foreground shadow"
                  : "border-border bg-card text-muted-foreground hover:text-foreground"
              }`}
            >
              {r} risk
            </button>
          ))}
        </div>

        <div className="rounded-2xl border border-primary/20 bg-primary/5 p-3 text-xs">
          <p className="font-medium text-primary">
            {risk === "Low"
              ? "Focus: Large-cap stocks and index funds"
              : risk === "Medium"
                ? "Focus: Balanced portfolio (large-cap + hybrid)"
                : "Focus: Growth-oriented mid & small caps"}
          </p>
        </div>

        <div className="space-y-3">
          {list.map((s) => (
            <Card key={s.ticker} className="rounded-2xl border-border/60">
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center justify-between text-base">
                  <span className="flex items-center gap-2">
                    <span className="grid h-8 w-8 place-items-center rounded-xl bg-primary/10 text-primary">
                      <LineIcon className="h-4 w-4" />
                    </span>
                    {s.name}
                  </span>
                  <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
                    {s.ticker}
                  </span>
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-0">
                <p className="text-xs text-muted-foreground">{s.category}</p>
                <p className="mt-1 text-sm">{s.note}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="rounded-2xl border border-warning/40 bg-warning/10 p-3 text-xs">
          All investment suggestions are for educational purposes only and are not financial advice.
        </div>
      </div>
    </AppShell>
  );
}