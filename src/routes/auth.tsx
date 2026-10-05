import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { z } from "zod";
import { Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { actions, useStore, type RiskLevel } from "@/lib/finai-store";
import { toast } from "sonner";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Sign in — Fincore AI" },
      { name: "description", content: "Log in or create a Fincore AI account to track finances and get AI recommendations." },
    ],
  }),
  component: AuthPage,
});

const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

const registerSchema = z.object({
  name: z.string().trim().min(2).max(60),
  email: z.string().trim().email(),
  password: z.string().min(6),
  age: z.coerce.number().int().min(15).max(100),
  occupation: z.string().trim().min(2).max(60),
  monthlyIncome: z.coerce.number().min(0).max(10_000_000),
  riskAppetite: z.enum(["Low", "Medium", "High"]),
  investmentDuration: z.coerce.number().int().min(1).max(40),
  financialGoal: z.string().trim().min(2).max(120),
});

function AuthPage() {
  const navigate = useNavigate();
  const authed = useStore((s) => s.authed);

  useEffect(() => {
    if (authed) navigate({ to: "/app/dashboard" });
  }, [authed, navigate]);

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto flex max-w-md flex-col px-5 py-8">
        <div className="flex items-center gap-2 text-primary">
          <span className="grid h-9 w-9 place-items-center rounded-xl" style={{ backgroundImage: "var(--gradient-primary)" }}>
            <Sparkles className="h-4 w-4 text-primary-foreground" />
          </span>
          <span className="text-lg font-semibold tracking-tight">Fincore AI</span>
        </div>
        <h1 className="mt-8 text-2xl font-bold tracking-tight">Welcome back</h1>
        <p className="mt-1 text-sm text-muted-foreground">Sign in or create an account to continue.</p>

        <Tabs defaultValue="login" className="mt-6">
          <TabsList className="grid w-full grid-cols-2 rounded-2xl">
            <TabsTrigger value="login" className="rounded-xl">Log in</TabsTrigger>
            <TabsTrigger value="register" className="rounded-xl">Register</TabsTrigger>
          </TabsList>
          <TabsContent value="login" className="mt-5">
            <LoginForm />
          </TabsContent>
          <TabsContent value="register" className="mt-5">
            <RegisterForm />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

function LoginForm() {
  const [email, setEmail] = useState("demo@finai.app");
  const [password, setPassword] = useState("demopass");

  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        const result = loginSchema.safeParse({ email, password });
        if (!result.success) {
          toast.error(result.error.issues[0].message);
          return;
        }
        // Demo login: create a default profile if none exists
        actions.login({
          name: "Alex Doe",
          email: result.data.email,
          age: 24,
          occupation: "Software Engineer",
          monthlyIncome: 45000,
          riskAppetite: "Medium",
          investmentDuration: 10,
          financialGoal: "Buy a home in 10 years",
        });
        toast.success("Welcome back!");
      }}
    >
      <Field label="Email">
        <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
      </Field>
      <Field label="Password">
        <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
      </Field>
      <Button type="submit" size="lg" className="w-full rounded-2xl">Log in</Button>
      <p className="text-center text-[11px] text-muted-foreground">Demo mode — any valid email/password works.</p>
    </form>
  );
}

function RegisterForm() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    age: "22",
    occupation: "",
    monthlyIncome: "45000",
    riskAppetite: "Medium" as RiskLevel,
    investmentDuration: "10",
    financialGoal: "",
  });
  const set = <K extends keyof typeof form>(k: K, v: (typeof form)[K]) => setForm((f) => ({ ...f, [k]: v }));

  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        const result = registerSchema.safeParse(form);
        if (!result.success) {
          toast.error(result.error.issues[0].message);
          return;
        }
        actions.register(result.data);
        toast.success("Account created — welcome to Fincore AI!");
      }}
    >
      <Field label="Full name">
        <Input value={form.name} onChange={(e) => set("name", e.target.value)} required />
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Age">
          <Input type="number" value={form.age} onChange={(e) => set("age", e.target.value)} required />
        </Field>
        <Field label="Occupation">
          <Input value={form.occupation} onChange={(e) => set("occupation", e.target.value)} required />
        </Field>
      </div>
      <Field label="Email">
        <Input type="email" value={form.email} onChange={(e) => set("email", e.target.value)} required />
      </Field>
      <Field label="Password">
        <Input type="password" value={form.password} onChange={(e) => set("password", e.target.value)} required />
      </Field>
      <Field label="Monthly income (₹)">
        <Input type="number" value={form.monthlyIncome} onChange={(e) => set("monthlyIncome", e.target.value)} required />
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
      <Field label="Primary financial goal">
        <Input value={form.financialGoal} onChange={(e) => set("financialGoal", e.target.value)} placeholder="e.g. Buy a home, retire at 55" />
      </Field>
      <Button type="submit" size="lg" className="w-full rounded-2xl">Create account</Button>
    </form>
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