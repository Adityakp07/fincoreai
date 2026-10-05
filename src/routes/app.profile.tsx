import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { UserCog } from "lucide-react";
import { AppShell } from "@/components/finai/AppShell";
import { actions, useStore, type RiskLevel } from "@/lib/finai-store";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";

export const Route = createFileRoute("/app/profile")({
  head: () => ({
    meta: [
      { title: "Profile — Fincore AI" },
      { name: "description", content: "Update your profile, income, risk appetite, and financial goals." },
    ],
  }),
  component: ProfilePage,
});

function ProfilePage() {
  const profile = useStore((s) => s.profile);
  const [form, setForm] = useState(() => ({
    name: profile?.name ?? "",
    email: profile?.email ?? "",
    age: String(profile?.age ?? ""),
    occupation: profile?.occupation ?? "",
    monthlyIncome: String(profile?.monthlyIncome ?? ""),
    riskAppetite: (profile?.riskAppetite ?? "Medium") as RiskLevel,
    investmentDuration: String(profile?.investmentDuration ?? 10),
    financialGoal: profile?.financialGoal ?? "",
  }));

  const set = <K extends keyof typeof form>(k: K, v: (typeof form)[K]) => setForm((f) => ({ ...f, [k]: v }));

  return (
    <AppShell title="Profile">
      <div className="space-y-4">
        <Card className="rounded-2xl border-border/60" style={{ backgroundImage: "var(--gradient-primary)" }}>
          <CardContent className="flex items-center gap-3 p-4 text-primary-foreground">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-white/20 ring-1 ring-white/25">
              <UserCog className="h-6 w-6" />
            </span>
            <div className="min-w-0">
              <p className="truncate text-lg font-semibold">{form.name || "Your profile"}</p>
              <p className="truncate text-xs opacity-85">{form.occupation || "Occupation"} • {form.email}</p>
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-border/60">
          <CardHeader className="pb-2"><CardTitle className="text-base">Settings</CardTitle></CardHeader>
          <CardContent>
            <form
              className="space-y-3"
              onSubmit={(e) => {
                e.preventDefault();
                const age = Number(form.age);
                const monthlyIncome = Number(form.monthlyIncome);
                const investmentDuration = Number(form.investmentDuration);
                if (!form.name.trim() || !form.email.trim()) return toast.error("Name and email required");
                actions.updateProfile({
                  name: form.name.trim(),
                  email: form.email.trim(),
                  occupation: form.occupation.trim(),
                  age: Number.isFinite(age) ? age : 0,
                  monthlyIncome: Number.isFinite(monthlyIncome) ? monthlyIncome : 0,
                  investmentDuration: Number.isFinite(investmentDuration) ? investmentDuration : 1,
                  riskAppetite: form.riskAppetite,
                  financialGoal: form.financialGoal.trim(),
                });
                toast.success("Profile updated");
              }}
            >
              <Field label="Full name">
                <Input value={form.name} onChange={(e) => set("name", e.target.value)} maxLength={60} />
              </Field>
              <Field label="Email">
                <Input type="email" value={form.email} onChange={(e) => set("email", e.target.value)} />
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Age">
                  <Input type="number" value={form.age} onChange={(e) => set("age", e.target.value)} />
                </Field>
                <Field label="Occupation">
                  <Input value={form.occupation} onChange={(e) => set("occupation", e.target.value)} maxLength={60} />
                </Field>
              </div>
              <Field label="Monthly income (₹)">
                <Input type="number" value={form.monthlyIncome} onChange={(e) => set("monthlyIncome", e.target.value)} />
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Risk appetite">
                  <Select value={form.riskAppetite} onValueChange={(v: RiskLevel) => set("riskAppetite", v)}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Low">Low</SelectItem>
                      <SelectItem value="Medium">Medium</SelectItem>
                      <SelectItem value="High">High</SelectItem>
                    </SelectContent>
                  </Select>
                </Field>
                <Field label="Duration (yrs)">
                  <Input type="number" value={form.investmentDuration} onChange={(e) => set("investmentDuration", e.target.value)} />
                </Field>
              </div>
              <Field label="Financial goal">
                <Input value={form.financialGoal} onChange={(e) => set("financialGoal", e.target.value)} maxLength={120} />
              </Field>
              <Button type="submit" className="w-full rounded-2xl">Save changes</Button>
            </form>
          </CardContent>
        </Card>

        <Button variant="outline" className="w-full rounded-2xl" onClick={() => actions.logout()}>
          Sign out
        </Button>
      </div>
    </AppShell>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label className="text-xs font-medium text-muted-foreground">{label}</Label>
      {children}
    </div>
  );
}