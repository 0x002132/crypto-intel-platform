import { NextRequest, NextResponse } from "next/server";
import {
  generateDailyBrief,
  analyzeScenario,
} from "@/lib/services/ai-analyst-service";
import { fetchMultipleTickers, fetchFundingRates, fetchFearGreedIndex } from "@/lib/services/price-service";
import { fetchWhaleTransactions } from "@/lib/services/onchain-service";
import { fetchCryptoNews } from "@/lib/services/sentiment-service";
import { fetchMacroIndicators } from "@/lib/services/macro-service";

export async function GET(request: NextRequest) {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "ANTHROPIC_API_KEY not configured" },
      { status: 500 }
    );
  }

  try {
    const [tickers, fundingRates, fearGreed, news, macroIndicators] =
      await Promise.all([
        fetchMultipleTickers([
          "BTCUSDT", "ETHUSDT", "SOLUSDT", "INJUSDT", "BNBUSDT",
        ]),
        fetchFundingRates(),
        fetchFearGreedIndex(),
        fetchCryptoNews(),
        fetchMacroIndicators(),
      ]);

    const whaleApiKey = process.env.WHALE_ALERT_API_KEY || "";
    const whaleTransactions = whaleApiKey
      ? await fetchWhaleTransactions(whaleApiKey)
      : [];

    const context = {
      tickers,
      fearGreed,
      fundingRates,
      whaleTransactions,
      news,
      technicals: [],
      macroIndicators,
      positions: [],
    };

    const brief = await generateDailyBrief(context, apiKey);
    return NextResponse.json({ data: brief, timestamp: Date.now() });
  } catch (error) {
    return NextResponse.json(
      { error: (error as Error).message },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "ANTHROPIC_API_KEY not configured" },
      { status: 500 }
    );
  }

  try {
    const body = await request.json();
    const { question } = body;

    const [tickers, fundingRates, fearGreed] = await Promise.all([
      fetchMultipleTickers(["BTCUSDT", "ETHUSDT", "SOLUSDT"]),
      fetchFundingRates(),
      fetchFearGreedIndex(),
    ]);

    const context = {
      tickers,
      fearGreed,
      fundingRates,
      whaleTransactions: [],
      news: [],
      technicals: [],
      macroIndicators: [],
      positions: [],
    };

    const analysis = await analyzeScenario(question, context, apiKey);
    return NextResponse.json({ data: analysis, timestamp: Date.now() });
  } catch (error) {
    return NextResponse.json(
      { error: (error as Error).message },
      { status: 500 }
    );
  }
}
