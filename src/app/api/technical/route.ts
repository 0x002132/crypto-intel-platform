import { NextRequest, NextResponse } from "next/server";
import { fetchKlines } from "@/lib/services/price-service";
import {
  calculateAllIndicators,
  detectPatterns,
  scanDivergences,
  identifyWyckoffPhase,
  calculateFibonacciLevels,
} from "@/lib/services/technical-service";
import type { Timeframe } from "@/lib/types";

const INTERVAL_MAP: Record<string, string> = {
  "15m": "15m",
  "1h": "1h",
  "4h": "4h",
  "1d": "1d",
  "1w": "1w",
};

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type") || "indicators";
  const symbol = searchParams.get("symbol") || "BTCUSDT";
  const timeframe = (searchParams.get("timeframe") || "4h") as Timeframe;

  try {
    const interval = INTERVAL_MAP[timeframe] || "4h";
    const candles = await fetchKlines(symbol, interval, 500);

    switch (type) {
      case "indicators": {
        const data = calculateAllIndicators(candles, symbol, timeframe);
        return NextResponse.json({ data, timestamp: Date.now() });
      }
      case "patterns": {
        const data = detectPatterns(candles, symbol, timeframe);
        return NextResponse.json({ data, timestamp: Date.now() });
      }
      case "divergences": {
        const data = scanDivergences(candles, symbol, timeframe);
        return NextResponse.json({ data, timestamp: Date.now() });
      }
      case "wyckoff": {
        const data = identifyWyckoffPhase(candles);
        data.symbol = symbol;
        return NextResponse.json({ data, timestamp: Date.now() });
      }
      case "fibonacci": {
        const highs = candles.map((c) => c.high);
        const lows = candles.map((c) => c.low);
        const swingHigh = Math.max(...highs.slice(-50));
        const swingLow = Math.min(...lows.slice(-50));
        const data = calculateFibonacciLevels(swingHigh, swingLow);
        return NextResponse.json({ data, timestamp: Date.now() });
      }
      case "multi-tf": {
        const timeframes: Timeframe[] = ["15m", "1h", "4h", "1d", "1w"];
        const results = await Promise.all(
          timeframes.map(async (tf) => {
            const int = INTERVAL_MAP[tf] || tf;
            const c = await fetchKlines(symbol, int, 200);
            return calculateAllIndicators(c, symbol, tf);
          })
        );
        return NextResponse.json({ data: results, timestamp: Date.now() });
      }
      default:
        return NextResponse.json({ error: "Unknown type" }, { status: 400 });
    }
  } catch (error) {
    return NextResponse.json(
      { error: (error as Error).message },
      { status: 500 }
    );
  }
}
