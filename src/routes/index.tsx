import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Sparkles, TrendingUp, ShieldCheck } from "lucide-react";
import { useEffect, useState } from "react";
import { useStore } from "@/lib/finai-store";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Fincore AI — Smart Finance for Everyone" },
      { name: "description", content: "Track spending, plan budgets, and get AI-powered SIP & stock recommendations tailored to your risk profile." },
    ],
  }),
  component: Splash,
});

function Splash() {
  const navigate = useNavigate();
  const authed = useStore((s) => s.authed);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setReady(true), 900);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (!ready) return;
    if (authed) navigate({ to: "/app/dashboard" });
  }, [ready, authed, navigate]);

  return (
    <div
      className="relative flex min-h-screen flex-col items-center justify-between overflow-hidden px-6 py-10 text-primary-foreground"
      style={{ backgroundImage: "var(--gradient-hero)" }}
    >
      <div className="pointer-events-none absolute inset-0 opacity-40 [background:radial-gradient(80%_50%_at_50%_0%,white_0%,transparent_60%)]" />
      <div className="relative mt-16 flex flex-col items-center text-center">
        <div className="grid h-20 w-20 place-items-center rounded-3xl bg-white/15 backdrop-blur-md ring-1 ring-white/25">
          <Sparkles className="h-10 w-10" />
        </div>
        <h1 className="mt-6 text-4xl font-bold tracking-tight">Fincore AI</h1>
        <p className="mt-2 max-w-xs text-sm text-primary-foreground/85">
          AI-powered personal finance & investment recommendations
        </p>
      </div>

      <div className="relative w-full max-w-sm space-y-3">
        <Feature icon={TrendingUp} title="Smart insights on your spending" />
        <Feature icon={Sparkles} title="Personalized SIP recommendations" />
        <Feature icon={ShieldCheck} title="Educational, privacy-first" />
      </div>

      <div className="relative w-full max-w-sm space-y-3">
        <Button
          size="lg"
          className="h-12 w-full rounded-2xl bg-white text-primary hover:bg-white/90"
          onClick={() => navigate({ to: "/auth" })}
        >
          Get started
        </Button>
        <p className="text-center text-[11px] text-primary-foreground/75">
          For educational use — not financial advice.
        </p>
      </div>
    </div>
  );
}

function Feature({ icon: Icon, title }: { icon: React.ComponentType<{ className?: string }>; title: string }) {
  return (
    <div className="flex items-center gap-3 rounded-2xl bg-white/10 p-3 backdrop-blur-md ring-1 ring-white/15">
      <span className="grid h-9 w-9 place-items-center rounded-xl bg-white/15">
        <Icon className="h-4 w-4" />
      </span>
      <p className="text-sm font-medium">{title}</p>
    </div>
  );
}
