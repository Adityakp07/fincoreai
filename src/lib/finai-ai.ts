import type { Category, ExpenseEntry, RiskLevel, UserProfile } from "./finai-store";

export interface Insight {
  title: string;
  detail: string;
  tone: "info" | "warn" | "good";
}

function pct(a: number, b: number) {
  if (!b) return 0;
  return ((a - b) / b) * 100;
}

export function generateInsights(
  thisMonth: ExpenseEntry[],
  lastMonth: ExpenseEntry[],
  income: number,
  budget: number,
): Insight[] {
  const out: Insight[] = [];
  const totalThis = thisMonth.reduce((a, b) => a + b.amount, 0);
  const totalLast = lastMonth.reduce((a, b) => a + b.amount, 0);
  const catSum = (list: ExpenseEntry[], c: Category) =>
    list.filter((e) => e.category === c).reduce((a, b) => a + b.amount, 0);

  const cats: Category[] = ["Food", "Travel", "Shopping", "Bills", "Entertainment", "Healthcare", "Others"];
  for (const c of cats) {
    const t = catSum(thisMonth, c);
    const l = catSum(lastMonth, c);
    if (t === 0 && l === 0) continue;
    const change = pct(t, l);
    if (l > 0 && change >= 15) {
      out.push({
        title: `${c} spending up ${change.toFixed(0)}%`,
        detail: `You spent ${change.toFixed(0)}% more on ${c.toLowerCase()} this month vs last.`,
        tone: "warn",
      });
    } else if (l > 0 && change <= -10) {
      out.push({
        title: `${c} spending down ${Math.abs(change).toFixed(0)}%`,
        detail: `Nice — you cut ${c.toLowerCase()} costs by ${Math.abs(change).toFixed(0)}%.`,
        tone: "good",
      });
    }
  }

  if (budget > 0 && totalThis > budget) {
    out.push({
      title: "Over budget",
      detail: `You've exceeded your monthly budget by ₹${(totalThis - budget).toLocaleString()}.`,
      tone: "warn",
    });
  }

  const ent = catSum(thisMonth, "Entertainment");
  if (ent > 0) {
    const savings = income - totalThis;
    if (savings > 0) {
      const gain = ent * 0.1;
      out.push({
        title: "Boost savings by 10%",
        detail: `Reducing entertainment by 10% (~₹${gain.toFixed(0)}) could grow your monthly savings.`,
        tone: "info",
      });
    }
  }

  if (income > 0) {
    const savingsRate = ((income - totalThis) / income) * 100;
    if (savingsRate < 20) {
      out.push({
        title: "Aim for 20% savings",
        detail: `Your savings rate is ${savingsRate.toFixed(0)}%. Try to keep it above 20% of income.`,
        tone: "info",
      });
    } else {
      out.push({
        title: "Strong savings rate",
        detail: `You're saving ${savingsRate.toFixed(0)}% of income — well above the 20% target.`,
        tone: "good",
      });
    }
  }

  if (out.length === 0) {
    out.push({
      title: "You're on track",
      detail: "Keep logging transactions — insights improve with more data.",
      tone: "good",
    });
  }
  return out.slice(0, 5);
}

export interface SIPRecommendation {
  sipAmount: number;
  emergencyFund: number;
  savingsTarget: number;
  allocation: { name: string; value: number }[];
  projectedCorpus: number;
  rateAssumed: number;
}

export function recommendSIP(
  profile: UserProfile,
  monthlyExpense: number,
): SIPRecommendation {
  const disposable = Math.max(profile.monthlyIncome - monthlyExpense, 0);
  const risk = profile.riskAppetite;
  const factor = risk === "High" ? 0.6 : risk === "Medium" ? 0.45 : 0.3;
  const sipAmount = Math.max(Math.round(disposable * factor), 500);
  const emergencyFund = Math.round(monthlyExpense * 6);
  const savingsTarget = Math.round(profile.monthlyIncome * 0.2);
  const rateAssumed = risk === "High" ? 14 : risk === "Medium" ? 12 : 9;
  const n = Math.max(profile.investmentDuration, 1) * 12;
  const r = rateAssumed / 100 / 12;
  const projectedCorpus = Math.round(sipAmount * ((Math.pow(1 + r, n) - 1) / r) * (1 + r));

  const allocation =
    risk === "High"
      ? [
          { name: "Equity Growth", value: 65 },
          { name: "Mid & Small Cap", value: 20 },
          { name: "Debt", value: 10 },
          { name: "Gold", value: 5 },
        ]
      : risk === "Medium"
        ? [
            { name: "Large Cap Equity", value: 45 },
            { name: "Hybrid Funds", value: 25 },
            { name: "Debt", value: 20 },
            { name: "Gold", value: 10 },
          ]
        : [
            { name: "Index Funds", value: 40 },
            { name: "Large Cap", value: 20 },
            { name: "Debt", value: 30 },
            { name: "Gold", value: 10 },
          ];
  return { sipAmount, emergencyFund, savingsTarget, allocation, projectedCorpus, rateAssumed };
}

export interface StockSuggestion {
  ticker: string;
  name: string;
  category: string;
  note: string;
}

export function recommendStocks(risk: RiskLevel): StockSuggestion[] {
  if (risk === "Low")
    return [
      { ticker: "NIFTYBEES", name: "Nifty 50 Index ETF", category: "Index Fund", note: "Broad market, low cost" },
      { ticker: "HDFCBANK", name: "HDFC Bank", category: "Large Cap", note: "Stable banking leader" },
      { ticker: "TCS", name: "Tata Consultancy Services", category: "Large Cap", note: "IT bellwether" },
      { ticker: "RELIANCE", name: "Reliance Industries", category: "Large Cap", note: "Diversified conglomerate" },
    ];
  if (risk === "Medium")
    return [
      { ticker: "ICICIBANK", name: "ICICI Bank", category: "Large Cap", note: "Balanced growth" },
      { ticker: "INFY", name: "Infosys", category: "Large Cap", note: "IT services" },
      { ticker: "BAJFINANCE", name: "Bajaj Finance", category: "Mid Cap Growth", note: "NBFC growth" },
      { ticker: "AXISBLUE", name: "Balanced Advantage Fund", category: "Hybrid", note: "Auto asset allocation" },
    ];
  return [
    { ticker: "TATAELXSI", name: "Tata Elxsi", category: "Mid Cap Growth", note: "R&D services" },
    { ticker: "DIXON", name: "Dixon Technologies", category: "Small Cap", note: "EMS growth story" },
    { ticker: "PERSISTENT", name: "Persistent Systems", category: "Mid Cap Growth", note: "Digital engineering" },
    { ticker: "SMALLCAP", name: "Small Cap Growth Fund", category: "Small Cap Fund", note: "High volatility" },
  ];
}

export function financialHealthScore(args: {
  income: number;
  expense: number;
  budget: number;
  hasEmergencyFundGoal: boolean;
}) {
  const { income, expense, budget } = args;
  if (income <= 0) return 40;
  const savingsRate = Math.max(((income - expense) / income) * 100, 0);
  let score = Math.min(savingsRate * 2, 60); // up to 60 from savings
  if (budget > 0 && expense <= budget) score += 20;
  else if (budget > 0) score += 5;
  if (args.hasEmergencyFundGoal) score += 10;
  score += 10; // baseline
  return Math.round(Math.max(0, Math.min(100, score)));
}

// ---------- Chatbot ----------

export function answerChat(q: string, ctx: {
  income: number;
  expense: number;
  budget: number;
  profile: UserProfile | null;
}): string {
  const s = q.toLowerCase();
  const savings = ctx.income - ctx.expense;
  const rate = ctx.income > 0 ? ((savings / ctx.income) * 100).toFixed(0) : "0";

  if (/sip/.test(s) && /what|explain|mean/.test(s))
    return "A SIP (Systematic Investment Plan) lets you invest a fixed amount at regular intervals — usually monthly — into a mutual fund. It builds discipline, averages market cost, and benefits from long-term compounding.";
  if (/how much.*save|save.*month|savings? target/.test(s))
    return `A common rule is to save at least 20% of income. Based on your ₹${ctx.income.toLocaleString()} income, that's about ₹${Math.round(ctx.income * 0.2).toLocaleString()} per month. Right now you're saving ~${rate}%.`;
  if (/emergency/.test(s))
    return `Build an emergency fund covering 6 months of expenses — around ₹${(ctx.expense * 6).toLocaleString()} for you. Park it in a liquid fund or high-yield savings account.`;
  if (/improve|better|financial health/.test(s))
    return "Three quick wins: (1) automate savings on payday, (2) cap discretionary spend (food out, entertainment) to a set % of income, (3) start a small SIP into an index fund and increase it 10% yearly.";
  if (/budget/.test(s))
    return ctx.budget > 0
      ? `Your current monthly budget is ₹${ctx.budget.toLocaleString()} and you've spent ₹${ctx.expense.toLocaleString()} so far.`
      : "Set a monthly budget in the Budget Planner. A 50/30/20 split (needs/wants/savings) is a solid starting point.";
  if (/stock|invest|mutual fund/.test(s))
    return "Match investments to risk: Low → index funds & large caps; Medium → balanced/hybrid; High → growth-oriented mid/small caps. Diversify and stay long-term. This is educational, not financial advice.";
  if (/hello|hi|hey/.test(s)) return "Hi! I'm your Fincore AI assistant. Ask me about saving, budgeting, SIPs, or investing.";
  return "I can help with saving, budgeting, SIPs, emergency funds, and general investing questions. Try: 'How much should I save every month?' or 'What is SIP?'";
}