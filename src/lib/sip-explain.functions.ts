import { createServerFn } from "@tanstack/react-start";

export interface SipExplainInput {
  name: string;
  age: number;
  monthlyIncome: number;
  monthlyExpense: number;
  riskAppetite: "Low" | "Medium" | "High";
  investmentDuration: number;
  sipAmount: number;
  projectedCorpus: number;
  rateAssumed: number;
  allocation: { name: string; value: number }[];
}

export const explainSip = createServerFn({ method: "POST" })
  .inputValidator((input: SipExplainInput) => input)
  .handler(async ({ data }) => {
    const key = process.env.LOVABLE_API_KEY;
    if (!key) throw new Error("Missing LOVABLE_API_KEY");

    const inr = (n: number) =>
      new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);

    const allocationText = data.allocation.map((a) => `${a.name} ${a.value}%`).join(", ");
    const disposable = data.monthlyIncome - data.monthlyExpense;

    const system =
      "You are Fincore AI, a friendly Indian personal-finance coach. Explain SIP recommendations in clear, encouraging language for a beginner. Use plain markdown with short sections and bullet points. Use ₹ formatting. Do NOT give guarantees or specific fund names. End with a one-line disclaimer that this is educational, not financial advice.";

    const user = `Generate a personalized SIP recommendation explanation for this user profile:

- Name: ${data.name}
- Age: ${data.age}
- Monthly income: ${inr(data.monthlyIncome)}
- Monthly expenses: ${inr(data.monthlyExpense)}
- Disposable/month: ${inr(disposable)}
- Risk appetite: ${data.riskAppetite}
- Investment horizon: ${data.investmentDuration} years
- Recommended monthly SIP: ${inr(data.sipAmount)}
- Assumed annual return: ${data.rateAssumed}%
- Projected corpus at horizon: ${inr(data.projectedCorpus)}
- Suggested allocation: ${allocationText}

Cover:
1) Why this SIP amount fits their income, expenses, and risk.
2) Why this asset allocation suits their risk & horizon.
3) What the projected corpus means (with the ${data.rateAssumed}% assumption caveat).
4) 2-3 concrete next steps (automate SIP, review yearly, emergency fund first).

Keep it under ~220 words.`;

    const res = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Lovable-API-Key": key,
      },
      body: JSON.stringify({
        model: "google/gemini-3.6-flash",
        messages: [
          { role: "system", content: system },
          { role: "user", content: user },
        ],
      }),
    });

    if (!res.ok) {
      const text = await res.text().catch(() => "");
      if (res.status === 429) throw new Error("Rate limit reached. Please try again in a moment.");
      if (res.status === 402) throw new Error("AI credits exhausted. Please add credits to continue.");
      throw new Error(`AI request failed (${res.status}): ${text.slice(0, 200)}`);
    }

    const json = (await res.json()) as { choices?: { message?: { content?: string } }[] };
    const content = json.choices?.[0]?.message?.content?.trim() ?? "";
    return { explanation: content };
  });