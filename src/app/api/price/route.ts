import { NextRequest, NextResponse } from "next/server";
import {
  fetchTicker,
  fetchMultipleTickers,
  fetchKlines,
  fetchFundingRates,
  fetchOpenInterest,
} from "@/lib/services/price-service";
import { fetchRecentLiquidations } from "@/lib/services/liquidation-service";
import { fetchTokenOrderBook, fetchLimitOrderClusters } from "@/lib/services/orderbook-service";
import { getCached, setCache } from "@/lib/cache";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type") || "ticker";
  const symbol = searchParams.get("symbol") || "BTCUSDT";
  const interval = searchParams.get("interval") || "1h";

  try {
    switch (type) {
      case "ticker": {
        const data = await fetchTicker(symbol);
        return NextResponse.json({ data, timestamp: Date.now() });
      }
      case "tickers": {
        const symbols = searchParams.get("symbols")?.split(",") || [
          "BTCUSDT", "ETHUSDT", "SOLUSDT", "INJUSDT", "BNBUSDT",
        ];
        const cacheKey = `tickers:${symbols.join(",")}`;
        const cached = getCached(cacheKey, 1500); // 1.5s cache for fast updates
        if (cached) return NextResponse.json({ data: cached, timestamp: Date.now() });
        const data = await fetchMultipleTickers(symbols);
        setCache(cacheKey, data);
        return NextResponse.json({ data, timestamp: Date.now() });
      }
      case "klines": {
        const limit = parseInt(searchParams.get("limit") || "500");
        const data = await fetchKlines(symbol, interval, limit);
        return NextResponse.json({ data, timestamp: Date.now() });
      }
      case "funding": {
        const cached = getCached("funding", 30000);
        if (cached) return NextResponse.json({ data: cached, timestamp: Date.now() });
        const data = await fetchFundingRates(
          searchParams.get("symbol") || undefined
        );
        setCache("funding", data);
        return NextResponse.json({ data, timestamp: Date.now() });
      }
      case "liquidations": {
        const cached = getCached("liquidations", 5000);
        if (cached) return NextResponse.json({ data: cached, timestamp: Date.now() });
        const data = await fetchRecentLiquidations();
        setCache("liquidations", data);
        return NextResponse.json({ data, timestamp: Date.now() });
      }
      case "orderbook": {
        const cacheKey = `orderbook:${symbol}`;
        const cached = getCached(cacheKey, 5000);
        if (cached) return NextResponse.json({ data: cached, timestamp: Date.now() });
        const data = await fetchTokenOrderBook(symbol);
        setCache(cacheKey, data);
        return NextResponse.json({ data, timestamp: Date.now() });
      }
      case "limit-orders": {
        const cacheKey = `limitorders:${symbol}`;
        const cached = getCached(cacheKey, 8000);
        if (cached) return NextResponse.json({ data: cached, timestamp: Date.now() });
        const data = await fetchLimitOrderClusters(symbol);
        setCache(cacheKey, data);
        return NextResponse.json({ data, timestamp: Date.now() });
      }
      case "oi": {
        const data = await fetchOpenInterest(symbol);
        return NextResponse.json({ data, timestamp: Date.now() });
      }
      default:
        return NextResponse.json(
          { error: "Unknown type" },
          { status: 400 }
        );
    }
  } catch (error) {
    return NextResponse.json(
      { error: (error as Error).message },
      { status: 500 }
    );
  }
}
