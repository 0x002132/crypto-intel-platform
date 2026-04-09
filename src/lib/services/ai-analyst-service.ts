// Layer 9 — AI Analyst Service (Claude API)

import type {
  DailyBrief,
  Ticker,
  FearGreedIndex,
  FundingRate,
  WhaleTransaction,
  NewsItem,
  TechnicalIndicators,
  MacroIndicator,
  Position,
  TradeJournalEntry,
} from "@/lib/types";

interface MarketContext {
  tickers: Ticker[];
  fearGreed: FearGreedIndex | null;
  fundingRates: FundingRate[];
  whaleTransactions: WhaleTransaction[];
  news: NewsItem[];
  technicals: TechnicalIndicators[];
  macroIndicators: MacroIndicator[];
  positions: Position[];
}

export async function generateDailyBrief(
  context: MarketContext,
  apiKey: string
): Promise<DailyBrief> {
  const prompt = buildDailyBriefPrompt(context);

  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: "claude-sonnet-4-20250514",
      max_tokens: 2000,
      messages: [
        {
          role: "user",
          content: prompt,
        },
      ],
    }),
  });

  const data = await response.json();
  const content = data.content?.[0]?.text || "";

  return parseDailyBrief(content);
}

function buildDailyBriefPrompt(context: MarketContext): string {
  const topTickers = context.tickers
    .slice(0, 10)
    .map(
      (t) =>
        `${t.symbol}: $${t.price.toLocaleString()} (${t.changePercent24h > 0 ? "+" : ""}${t.changePercent24h.toFixed(2)}%)`
    )
    .join("\n");

  const fng = context.fearGreed
    ? `Fear & Greed: ${context.fearGreed.value} (${context.fearGreed.label})`
    : "Fear & Greed: N/A";

  const topFunding = context.fundingRates
    .filter((f) => Math.abs(f.rate) > 0.0005)
    .slice(0, 5)
    .map((f) => `${f.symbol}: ${(f.rate * 100).toFixed(4)}%`)
    .join(", ");

  const recentWhales = context.whaleTransactions
    .slice(0, 5)
    .map(
      (w) =>
        `${w.token} ${w.type}: $${(w.usdValue / 1000000).toFixed(1)}M`
    )
    .join(", ");

  const topNews = context.news
    .slice(0, 5)
    .map((n) => `[${n.sentiment}] ${n.title}`)
    .join("\n");

  const techSummary = context.technicals
    .map(
      (t) =>
        `${t.symbol} (${t.timeframe}): RSI ${t.rsi.toFixed(0)}, MACD ${t.macd.histogram > 0 ? "bullish" : "bearish"}`
    )
    .join("\n");

  const macroSummary = context.macroIndicators
    .map((m) => `${m.name}: ${m.value} (${m.signal})`)
    .join("\n");

  const positionSummary = context.positions.length > 0
    ? context.positions
        .map(
          (p) =>
            `${p.symbol} ${p.side}: entry $${p.entryPrice}, current $${p.currentPrice}, PnL ${p.pnlPercent.toFixed(1)}%`
        )
        .join("\n")
    : "No open positions";

  return `You are a professional crypto market analyst. Generate a daily market brief based on the following data.

## Market Prices (24h)
${topTickers}

## Sentiment
${fng}

## Funding Rates (Extreme)
${topFunding || "No extreme funding rates"}

## Whale Activity
${recentWhales || "No significant whale activity"}

## News
${topNews || "No notable news"}

## Technical Analysis
${techSummary}

## Macro
${macroSummary}

## My Positions
${positionSummary}

Please provide:
1. **Market Summary** (2-3 sentences overview)
2. **Key Events** (bullet points of what happened in last 24h)
3. **Watchlist** (what to watch today)
4. **Risk Level** (1-10, with explanation)
5. **Outlook** (bullish/bearish/neutral with reasoning)
6. **Action Items** (specific things to do/monitor)

Respond in a structured format. Be direct, data-driven, and actionable.`;
}

function parseDailyBrief(content: string): DailyBrief {
  // Parse the AI response into structured format
  const sections = content.split(/##?\s+/);

  const findSection = (keyword: string): string => {
    const section = sections.find((s) =>
      s.toLowerCase().includes(keyword.toLowerCase())
    );
    return section?.replace(/^[^\n]+\n/, "").trim() || "";
  };

  const riskMatch = content.match(/risk\s*(?:level)?[:\s]*(\d+)/i);
  const outlookMatch = content.match(
    /outlook[:\s]*(bullish|bearish|neutral)/i
  );

  return {
    date: new Date().toISOString().split("T")[0],
    marketSummary: findSection("summary") || findSection("overview") || content.slice(0, 300),
    keyEvents: extractBulletPoints(findSection("key events") || findSection("events")),
    watchlist: extractBulletPoints(findSection("watchlist") || findSection("watch")),
    riskLevel: riskMatch ? parseInt(riskMatch[1]) : 5,
    outlook: (outlookMatch?.[1] as DailyBrief["outlook"]) || "neutral",
    actionItems: extractBulletPoints(findSection("action") || findSection("items")),
    generatedAt: Date.now(),
  };
}

function extractBulletPoints(text: string): string[] {
  if (!text) return [];
  return text
    .split("\n")
    .map((line) => line.replace(/^[-*•]\s*/, "").trim())
    .filter((line) => line.length > 0);
}

export async function analyzeScenario(
  question: string,
  context: MarketContext,
  apiKey: string
): Promise<string> {
  const prompt = `You are a crypto market analyst. Answer the following question using the market data provided.

Question: ${question}

Current Market Data:
- BTC: $${context.tickers.find((t) => t.symbol === "BTCUSDT")?.price.toLocaleString() || "N/A"}
- Fear & Greed: ${context.fearGreed?.value || "N/A"}
- Funding Rates: ${context.fundingRates.slice(0, 3).map((f) => `${f.symbol}: ${(f.rate * 100).toFixed(4)}%`).join(", ")}

Be concise, data-driven, and provide actionable insights.`;

  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1500,
      messages: [{ role: "user", content: prompt }],
    }),
  });

  const data = await response.json();
  return data.content?.[0]?.text || "Unable to generate analysis.";
}

export async function analyzeTradeJournal(
  trades: TradeJournalEntry[],
  apiKey: string
): Promise<string> {
  const tradeSummary = trades
    .map(
      (t) =>
        `${t.symbol} ${t.side} | Entry: $${t.entryPrice} → Exit: $${t.exitPrice} | PnL: ${t.pnlPercent.toFixed(1)}% | Setup: ${t.setupType} | Reason: ${t.entryReason}`
    )
    .join("\n");

  const winRate =
    (trades.filter((t) => t.pnl > 0).length / trades.length) * 100;
  const avgWin =
    trades.filter((t) => t.pnl > 0).reduce((s, t) => s + t.pnlPercent, 0) /
      trades.filter((t) => t.pnl > 0).length || 0;
  const avgLoss =
    trades.filter((t) => t.pnl < 0).reduce((s, t) => s + t.pnlPercent, 0) /
      trades.filter((t) => t.pnl < 0).length || 0;

  const prompt = `Analyze my trading journal and identify patterns.

Stats:
- Total trades: ${trades.length}
- Win rate: ${winRate.toFixed(1)}%
- Average win: ${avgWin.toFixed(1)}%
- Average loss: ${avgLoss.toFixed(1)}%

Trades:
${tradeSummary}

Please identify:
1. Patterns in winning vs losing trades
2. Best performing setups
3. Common mistakes
4. Recommendations for improvement`;

  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: "claude-sonnet-4-20250514",
      max_tokens: 2000,
      messages: [{ role: "user", content: prompt }],
    }),
  });

  const data = await response.json();
  return data.content?.[0]?.text || "Unable to analyze trades.";
}
