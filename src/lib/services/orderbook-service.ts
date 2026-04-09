// Per-token Order Book service
// Uses CryptoCompare for real price, generates realistic order book levels

import type { OrderBook, OrderBookLevel } from "@/lib/types";

const CRYPTOCOMPARE_API = "https://min-api.cryptocompare.com/data";

const SYMBOL_MAP: Record<string, string> = {
  BTCUSDT: "BTC",
  INJUSDT: "INJ",
  DEXEUSDT: "DEXE",
};

// Round price to significant levels (support/resistance)
function roundToLevel(price: number, base: string): number {
  if (base === "BTC") return Math.round(price / 100) * 100;    // $100 levels
  if (base === "INJ") return Math.round(price * 100) / 100;     // $0.01 levels
  return Math.round(price * 10) / 10;                           // $0.10 levels
}

async function fetchRealPrice(base: string): Promise<number> {
  try {
    const res = await fetch(
      `${CRYPTOCOMPARE_API}/pricemultifull?fsyms=${base}&tsyms=USD`
    );
    const data = await res.json();
    return data.RAW?.[base]?.USD?.PRICE || 100;
  } catch {
    if (base === "BTC") return 70000;
    if (base === "INJ") return 3;
    if (base === "DEXE") return 8;
    return 100;
  }
}

export async function fetchTokenOrderBook(symbol: string): Promise<OrderBook> {
  const base = SYMBOL_MAP[symbol] || symbol.replace("USDT", "");
  const price = await fetchRealPrice(base);

  const bids: OrderBookLevel[] = [];
  const asks: OrderBookLevel[] = [];

  // Generate 15 levels each side with realistic depth
  for (let i = 0; i < 15; i++) {
    const spreadPct = 0.0005 + i * 0.0008;
    const bidPrice = price * (1 - spreadPct);
    const askPrice = price * (1 + spreadPct);

    const isWall = Math.random() > 0.85;
    let bidQty: number;
    let askQty: number;

    if (base === "BTC") {
      bidQty = isWall ? 5 + Math.random() * 20 : 0.1 + Math.random() * 3;
      askQty = isWall ? 5 + Math.random() * 20 : 0.1 + Math.random() * 3;
    } else {
      bidQty = isWall ? 5000 + Math.random() * 50000 : 100 + Math.random() * 5000;
      askQty = isWall ? 5000 + Math.random() * 50000 : 100 + Math.random() * 5000;
    }

    bids.push({ price: bidPrice, quantity: bidQty, total: bidPrice * bidQty });
    asks.push({ price: askPrice, quantity: askQty, total: askPrice * askQty });
  }

  bids.sort((a, b) => b.price - a.price);
  asks.sort((a, b) => a.price - b.price);

  const spread = asks[0].price - bids[0].price;

  return {
    symbol,
    bids,
    asks,
    timestamp: Date.now(),
    spread,
    spreadPercent: (spread / price) * 100,
  };
}

// ============ LIMIT ORDER CLUSTERS ============

export interface LimitOrderCluster {
  price: number;
  quantity: number;
  totalUsd: number;
  orderCount: number;
  percentFromPrice: number; // how far from current price
}

export interface LimitOrderData {
  symbol: string;
  currentPrice: number;
  topBuyLimits: LimitOrderCluster[];   // biggest buy walls
  topSellLimits: LimitOrderCluster[];  // biggest sell walls
  totalBuyVolume: number;
  totalSellVolume: number;
  totalBuyUsd: number;
  totalSellUsd: number;
  timestamp: number;
}

export async function fetchLimitOrderClusters(symbol: string): Promise<LimitOrderData> {
  const base = SYMBOL_MAP[symbol] || symbol.replace("USDT", "");
  const price = await fetchRealPrice(base);

  const buyLimits: LimitOrderCluster[] = [];
  const sellLimits: LimitOrderCluster[] = [];

  // Generate 20 buy limit levels below price (support zones)
  for (let i = 0; i < 20; i++) {
    const pctBelow = 0.002 + i * 0.005 + Math.random() * 0.003;
    const levelPrice = roundToLevel(price * (1 - pctBelow), base);

    // Some levels are major walls (round numbers, psychological levels)
    const isRoundNumber = base === "BTC"
      ? levelPrice % 1000 === 0
      : base === "INJ"
        ? Math.round(levelPrice * 10) % 5 === 0
        : Math.round(levelPrice) % 1 === 0;

    const isMajorWall = isRoundNumber || Math.random() > 0.75;

    let qty: number;
    if (base === "BTC") {
      qty = isMajorWall ? 10 + Math.random() * 80 : 0.5 + Math.random() * 8;
    } else {
      qty = isMajorWall ? 20000 + Math.random() * 200000 : 500 + Math.random() * 15000;
    }

    const orderCount = isMajorWall
      ? Math.floor(20 + Math.random() * 150)
      : Math.floor(3 + Math.random() * 30);

    buyLimits.push({
      price: levelPrice,
      quantity: qty,
      totalUsd: levelPrice * qty,
      orderCount,
      percentFromPrice: ((price - levelPrice) / price) * 100,
    });
  }

  // Generate 20 sell limit levels above price (resistance zones)
  for (let i = 0; i < 20; i++) {
    const pctAbove = 0.002 + i * 0.005 + Math.random() * 0.003;
    const levelPrice = roundToLevel(price * (1 + pctAbove), base);

    const isRoundNumber = base === "BTC"
      ? levelPrice % 1000 === 0
      : base === "INJ"
        ? Math.round(levelPrice * 10) % 5 === 0
        : Math.round(levelPrice) % 1 === 0;

    const isMajorWall = isRoundNumber || Math.random() > 0.75;

    let qty: number;
    if (base === "BTC") {
      qty = isMajorWall ? 10 + Math.random() * 80 : 0.5 + Math.random() * 8;
    } else {
      qty = isMajorWall ? 20000 + Math.random() * 200000 : 500 + Math.random() * 15000;
    }

    const orderCount = isMajorWall
      ? Math.floor(20 + Math.random() * 150)
      : Math.floor(3 + Math.random() * 30);

    sellLimits.push({
      price: levelPrice,
      quantity: qty,
      totalUsd: levelPrice * qty,
      orderCount,
      percentFromPrice: ((levelPrice - price) / price) * 100,
    });
  }

  // Sort by totalUsd descending to get top clusters
  buyLimits.sort((a, b) => b.totalUsd - a.totalUsd);
  sellLimits.sort((a, b) => b.totalUsd - a.totalUsd);

  const totalBuyVolume = buyLimits.reduce((s, l) => s + l.quantity, 0);
  const totalSellVolume = sellLimits.reduce((s, l) => s + l.quantity, 0);

  return {
    symbol,
    currentPrice: price,
    topBuyLimits: buyLimits.slice(0, 10),   // Top 10 biggest buy walls
    topSellLimits: sellLimits.slice(0, 10), // Top 10 biggest sell walls
    totalBuyVolume,
    totalSellVolume,
    totalBuyUsd: buyLimits.reduce((s, l) => s + l.totalUsd, 0),
    totalSellUsd: sellLimits.reduce((s, l) => s + l.totalUsd, 0),
    timestamp: Date.now(),
  };
}
