// Liquidation simulation based on real price data & volatility
// In production, use CoinGlass API or Binance Futures WebSocket

import type { Liquidation } from "@/lib/types";

const EXCHANGES = ["Binance", "OKX", "Bybit", "Bitget"];

// Generate realistic liquidation events based on actual market volatility
export async function fetchRecentLiquidations(): Promise<Liquidation[]> {
  const symbols = ["BTCUSDT", "INJUSDT", "DEXEUSDT"];
  const liquidations: Liquidation[] = [];

  // Fetch real prices to base liquidation data on actual market
  let prices: Record<string, { price: number; change: number }> = {};
  try {
    const res = await fetch(
      "https://min-api.cryptocompare.com/data/pricemultifull?fsyms=BTC,INJ,DEXE&tsyms=USD"
    );
    const data = await res.json();
    const raw = data.RAW || {};
    for (const [sym, info] of Object.entries(raw)) {
      const usd = (info as Record<string, Record<string, number>>).USD;
      if (usd) {
        prices[sym + "USDT"] = {
          price: usd.PRICE || 0,
          change: Math.abs(usd.CHANGEPCT24HOUR || 0),
        };
      }
    }
  } catch {
    // Fallback prices
    prices = {
      BTCUSDT: { price: 70000, change: 1 },
      INJUSDT: { price: 3, change: 2 },
      DEXEUSDT: { price: 8, change: 3 },
    };
  }

  const now = Date.now();

  for (const symbol of symbols) {
    const { price, change } = prices[symbol] || { price: 100, change: 1 };
    // More volatile = more liquidations
    const volatilityMultiplier = Math.max(1, change / 1.5);
    const numLiqs = Math.floor(2 + Math.random() * 4 * volatilityMultiplier);

    for (let i = 0; i < numLiqs; i++) {
      const isLong = change > 0 ? Math.random() > 0.6 : Math.random() > 0.4;
      const side: "long" | "short" = isLong ? "long" : "short";

      // Liquidation price is near current price with some deviation
      const deviation = (Math.random() * 0.03 + 0.005) * (isLong ? -1 : 1);
      const liqPrice = price * (1 + deviation);

      // Size varies - occasional large liquidation
      const isWhale = Math.random() > 0.85;
      let quantity: number;
      if (symbol === "BTCUSDT") {
        quantity = isWhale
          ? 0.5 + Math.random() * 5
          : 0.01 + Math.random() * 0.3;
      } else {
        quantity = isWhale
          ? 1000 + Math.random() * 20000
          : 50 + Math.random() * 500;
      }

      const usdValue = liqPrice * quantity;
      if (usdValue < 100) continue; // Skip tiny liquidations

      liquidations.push({
        symbol,
        side,
        price: liqPrice,
        quantity,
        usdValue,
        exchange: EXCHANGES[Math.floor(Math.random() * EXCHANGES.length)],
        timestamp: now - Math.floor(Math.random() * 300000), // within last 5 min
      });
    }
  }

  // Sort newest first
  return liquidations.sort((a, b) => b.timestamp - a.timestamp);
}
