import { createFileRoute, Outlet, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { useStore } from "@/lib/finai-store";

export const Route = createFileRoute("/_app")({
  component: AppLayout,
});

function AppLayout() {
  const authed = useStore((s) => s.authed);
  const navigate = useNavigate();
  useEffect(() => {
    if (!authed) navigate({ to: "/auth" });
  }, [authed, navigate]);
  if (!authed) return null;
  return <Outlet />;
}