import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Plus, Trash2, Wallet } from "lucide-react";
import { AppShell, formatINR } from "@/components/finai/AppShell";
import { actions, useStore } from "@/lib/finai-store";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

export const Route = createFileRoute("/app/income")({
  head: () => ({
    meta: [
      { title: "Income — Fincore AI" },
      { name: "description", content: "Add, edit, and track your income sources." },
    ],
  }),
  component: IncomePage,
});

function IncomePage() {
  const incomes = useStore((s) => s.incomes);
  const [source, setSource] = useState("Salary");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));

  const total = incomes.reduce((a, b) => a + b.amount, 0);

  return (
    <AppShell title="Income">
      <div className="space-y-4">
        <Card className="rounded-2xl border-border/60" style={{ backgroundImage: "var(--gradient-primary)" }}>
          <CardContent className="p-4 text-primary-foreground">
            <p className="text-xs opacity-80">Total tracked income</p>
            <p className="mt-1 text-3xl font-bold">{formatINR(total)}</p>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-border/60">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-base">
              <Plus className="h-4 w-4" /> Add income
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form
              className="space-y-3"
              onSubmit={(e) => {
                e.preventDefault();
                const amt = Number(amount);
                if (!source.trim() || !amt || amt <= 0) return toast.error("Enter valid source and amount");
                actions.addIncome({ source: source.trim().slice(0, 60), amount: amt, date: new Date(date).toISOString() });
                setAmount("");
                toast.success("Income added");
              }}
            >
              <div className="space-y-1.5">
                <Label className="text-xs">Source</Label>
                <Input value={source} onChange={(e) => setSource(e.target.value)} maxLength={60} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label className="text-xs">Amount (₹)</Label>
                  <Input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} min={0} />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">Date</Label>
                  <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
                </div>
              </div>
              <Button type="submit" className="w-full rounded-2xl">Add income</Button>
            </form>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-border/60">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">History</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {incomes.length === 0 ? (
              <p className="text-sm text-muted-foreground">No income entries yet.</p>
            ) : (
              incomes.map((i) => (
                <div key={i.id} className="flex items-center justify-between gap-3 rounded-xl bg-muted/40 p-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
                      <Wallet className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">{i.source}</p>
                      <p className="text-[11px] text-muted-foreground">{new Date(i.date).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-semibold text-success">+{formatINR(i.amount)}</p>
                    <Button variant="ghost" size="icon" onClick={() => actions.deleteIncome(i.id)} aria-label="Delete">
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