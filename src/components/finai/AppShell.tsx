import { Link, useLocation } from "@tanstack/react-router";
import {
  LayoutDashboard,
  Wallet,
  Receipt,
  Target,
  TrendingUp,
  LineChart,
  MessagesSquare,
  FileBarChart2,
  UserCog,
  Moon,
  Sun,
  LogOut,
  Sparkles,
} from "lucide-react";
import type { ReactNode } from "react";
import { actions, useStore } from "@/lib/finai-store";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

const primaryNav = [
  { to: "/app/dashboard", label: "Home", icon: LayoutDashboard },
  { to: "/app/expenses", label: "Expenses", icon: Receipt },
  { to: "/app/sip", label: "Invest", icon: TrendingUp },
  { to: "/app/chatbot", label: "AI", icon: Sparkles },
  { to: "/app/profile", label: "Profile", icon: UserCog },
];

const moreNav = [
  { to: "/app/income", label: "Income", icon: Wallet },
  { to: "/app/budget", label: "Budget", icon: Target },
  { to: "/app/stocks", label: "Stocks", icon: LineChart },
  { to: "/app/reports", label: "Reports", icon: FileBarChart2 },
  { to: "/app/chatbot", label: "Chat", icon: MessagesSquare },
];

export function AppShell({ title, children, right }: { title: string; children: ReactNode; right?: ReactNode }) {
  const theme = useStore((s) => s.theme);
  const profile = useStore((s) => s.profile);
  const location = useLocation();

  return (
    <div className="min-h-screen bg-background pb-24">
      <header className="sticky top-0 z-30 border-b border-border/60 bg-background/80 backdrop-blur-lg">
        <div className="mx-auto flex max-w-md items-center justify-between gap-3 px-4 py-3">
          <div className="min-w-0">
            <p className="truncate text-xs text-muted-foreground">
              {profile ? `Hi, ${profile.name.split(" ")[0]}` : "Welcome"}
            </p>
            <h1 className="truncate text-lg font-semibold tracking-tight">{title}</h1>
          </div>
          <div className="flex shrink-0 items-center gap-1">
            {right}
            <Button
              variant="ghost"
              size="icon"
              aria-label="Toggle theme"
              onClick={() => actions.toggleTheme()}
            >
              {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </Button>
            <Button variant="ghost" size="icon" aria-label="Sign out" onClick={() => actions.logout()}>
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-md px-4 py-5">{children}</main>

      <nav
        className="fixed inset-x-0 bottom-0 z-40 border-t border-border/60 bg-background/95 backdrop-blur-lg"
        aria-label="Primary"
      >
        <div className="mx-auto grid max-w-md grid-cols-5">
          {primaryNav.map((item) => {
            const Icon = item.icon;
            const active = location.pathname.startsWith(item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                className={cn(
                  "flex flex-col items-center gap-1 py-2.5 text-[11px] font-medium transition-colors",
                  active ? "text-primary" : "text-muted-foreground hover:text-foreground",
                )}
              >
                <span
                  className={cn(
                    "grid h-9 w-9 place-items-center rounded-2xl transition-all",
                    active ? "bg-primary/10 ring-1 ring-primary/30" : "",
                  )}
                >
                  <Icon className="h-4 w-4" />
                </span>
                {item.label}
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

export function MoreLinks() {
  return (
    <div className="grid grid-cols-2 gap-3">
      {moreNav.map((n) => {
        const Icon = n.icon;
        return (
          <Link
            key={n.to + n.label}
            to={n.to}
            className="group flex items-center gap-3 rounded-2xl border border-border/60 bg-card p-3 shadow-sm transition hover:border-primary/40 hover:shadow-md"
          >
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-primary/10 text-primary">
              <Icon className="h-4 w-4" />
            </span>
            <span className="text-sm font-medium">{n.label}</span>
          </Link>
        );
      })}
    </div>
  );
}

export function StatCard({
  label,
  value,
  hint,
  gradient,
  icon: Icon,
}: {
  label: string;
  value: string;
  hint?: string;
  gradient?: boolean;
  icon?: React.ComponentType<{ className?: string }>;
}) {
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-2xl border border-border/60 p-4 shadow-sm",
        gradient ? "text-primary-foreground" : "bg-card",
      )}
      style={gradient ? { backgroundImage: "var(--gradient-primary)", boxShadow: "var(--shadow-card)" } : undefined}
    >
      <div className="flex items-center justify-between">
        <p className={cn("text-xs font-medium", gradient ? "text-primary-foreground/80" : "text-muted-foreground")}>
          {label}
        </p>
        {Icon ? <Icon className={cn("h-4 w-4", gradient ? "opacity-90" : "text-muted-foreground")} /> : null}
      </div>
      <p className="mt-2 text-2xl font-semibold tracking-tight">{value}</p>
      {hint ? (
        <p className={cn("mt-1 text-[11px]", gradient ? "text-primary-foreground/80" : "text-muted-foreground")}>
          {hint}
        </p>
      ) : null}
    </div>
  );
}

export function formatINR(n: number) {
  return "₹" + Math.round(n).toLocaleString("en-IN");
}