import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { Send, Sparkles } from "lucide-react";
import { AppShell } from "@/components/finai/AppShell";
import { useMonthTotals, useStore } from "@/lib/finai-store";
import { answerChat } from "@/lib/finai-ai";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/app/chatbot")({
  head: () => ({
    meta: [
      { title: "AI Chatbot — Fincore AI" },
      { name: "description", content: "Ask a finance assistant about saving, budgeting, SIPs, and investing." },
    ],
  }),
  component: ChatbotPage,
});

interface Msg { id: string; role: "user" | "assistant"; text: string }

function ChatbotPage() {
  const profile = useStore((s) => s.profile);
  const budget = useStore((s) => s.budget);
  const totals = useMonthTotals();
  const [messages, setMessages] = useState<Msg[]>([
    { id: "w", role: "assistant", text: "Hi! I'm your Fincore AI assistant. Ask me about saving, SIPs, budgeting, or investing." },
  ]);
  const [input, setInput] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  function send() {
    const t = input.trim();
    if (!t) return;
    const user: Msg = { id: crypto.randomUUID(), role: "user", text: t };
    const reply = answerChat(t, {
      income: totals.income,
      expense: totals.expense,
      budget,
      profile,
    });
    const assistant: Msg = { id: crypto.randomUUID(), role: "assistant", text: reply };
    setMessages((m) => [...m, user, assistant]);
    setInput("");
    setTimeout(() => inputRef.current?.focus(), 0);
  }

  const suggestions = [
    "How much should I save every month?",
    "What is SIP?",
    "How can I improve my financial health?",
    "Emergency fund advice?",
  ];

  return (
    <AppShell title="AI Assistant">
      <div className="flex min-h-[70vh] flex-col gap-3">
        <div className="flex-1 space-y-3">
          {messages.map((m) => (
            <div key={m.id} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
              <div
                className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm shadow-sm ${
                  m.role === "user"
                    ? "bg-primary text-primary-foreground rounded-br-md"
                    : "bg-muted rounded-bl-md"
                }`}
              >
                {m.role === "assistant" && (
                  <div className="mb-1 flex items-center gap-1.5 text-[11px] text-primary">
                    <Sparkles className="h-3 w-3" /> Fincore AI
                  </div>
                )}
                <p className="whitespace-pre-wrap leading-relaxed">{m.text}</p>
              </div>
            </div>
          ))}
          <div ref={endRef} />
        </div>

        <div className="flex flex-wrap gap-2">
          {suggestions.map((s) => (
            <button
              key={s}
              onClick={() => setInput(s)}
              className="rounded-full border border-border bg-card px-3 py-1.5 text-[11px] text-muted-foreground hover:border-primary/40 hover:text-foreground"
            >
              {s}
            </button>
          ))}
        </div>

        <form
          className="sticky bottom-20 flex items-center gap-2 rounded-2xl border border-border bg-background/95 p-2 shadow-lg backdrop-blur"
          onSubmit={(e) => {
            e.preventDefault();
            send();
          }}
        >
          <Input
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about saving, SIP, budgeting..."
            maxLength={280}
            className="border-0 shadow-none focus-visible:ring-0"
          />
          <Button type="submit" size="icon" className="rounded-xl">
            <Send className="h-4 w-4" />
          </Button>
        </form>
      </div>
    </AppShell>
  );
}