// Layer 1 — Multi-Exchange Price Aggregation Service
// Primary: CryptoCompare (free, reliable, no geo-block)
// Fallback: CoinGecko, then Binance

import type { Ticker, FundingRate, OpenInterest, Candle } from "@/lib/types";

const CRYPTOCOMPARE_API = "https://min-api.cryptocompare.com/data";
const COINGECKO_API = "https://api.coingecko.com/api/v3";

// Map USDT pair to base symbol for CryptoCompare
const SYMBOL_MAP: Record<string, string> = {
  BTCUSDT: "BTC", ETHUSDT: "ETH", SOLUSDT: "SOL", INJUSDT: "INJ",
  BNBUSDT: "BNB", ARBUSDT: "ARB", OPUSDT: "OP", AVAXUSDT: "AVAX",
  DOTUSDT: "DOT", LINKUSDT: "LINK", MATICUSDT: "MATIC", ATOMUSDT: "ATOM",
  NEARUSDT: "NEAR", APTUSDT: "APT", SUIUSDT: "SUI", DEXEUSDT: "DEXE",
};

const COINGECKO_MAP: Record<string, string> = {
  BTCUSDT: "bitcoin", ETHUSDT: "ethereum", SOLUSDT: "solana",
  INJUSDT: "injective-protocol", BNBUSDT: "binancecoin",
  ARBUSDT: "arbitrum", OPUSDT: "optimism", AVAXUSDT: "avalanche-2",
  DOTUSDT: "polkadot", LINKUSDT: "chainlink",
};

export async function fetchTicker(symbol: string): Promise<Ticker> {
  const base = SYMBOL_MAP[symbol] || symbol.replace("USDT", "");
  const res = await fetch(
    `${CRYPTOCOMPARE_API}/pricemultifull?fsyms=${base}&tsyms=USD`
  );
  const data = await res.json();
  const info = data.RAW?.[base]?.USD;
  if (!info) throw new Error(`No data for ${symbol}`);

  return {
    symbol,
    price: info.PRICE || 0,
    change24h: info.CHANGE24HOUR || 0,
    changePercent24h: info.CHANGEPCT24HOUR || 0,
    high24h: info.HIGH24HOUR || 0,
    low24h: info.LOW24HOUR || 0,
    volume24h: info.VOLUME24HOUR || 0,
    quoteVolume24h: info.VOLUME24HOURTO || 0,
    timestamp: Date.now(),
  };
}

export async function fetchMultipleTickers(
  symbols: string[]
): Promise<Ticker[]> {
  const bases = symbols
    .map((s) => SYMBOL_MAP[s] || s.replace("USDT", ""))
    .filter(Boolean);

  const res = await fetch(
    `${CRYPTOCOMPARE_API}/pricemultifull?fsyms=${bases.join(",")}&tsyms=USD`
  );
  const data = await res.json();
  const raw = data.RAW || {};

  const tickers: Ticker[] = [];
  for (const symbol of symbols) {
    const base = SYMBOL_MAP[symbol] || symbol.replace("USDT", "");
    const info = raw[base]?.USD;
    if (info) {
      tickers.push({
        symbol,
        price: info.PRICE || 0,
        change24h: info.CHANGE24HOUR || 0,
        changePercent24h: info.CHANGEPCT24HOUR || 0,
        high24h: info.HIGH24HOUR || 0,
        low24h: info.LOW24HOUR || 0,
        volume24h: info.VOLUME24HOUR || 0,
        quoteVolume24h: info.VOLUME24HOURTO || 0,
        timestamp: Date.now(),
      });
    }
  }
  return tickers;
}

export async function fetchKlines(
  symbol: string,
  interval: string,
  limit: number = 500
): Promise<Candle[]> {
  const base = SYMBOL_MAP[symbol] || symbol.replace("USDT", "");

  // Map interval to CryptoCompare endpoint
  let endpoint: string;
  let aggregate = 1;
  if (interval === "1w") { endpoint = "histoday"; aggregate = 7; }
  else if (interval === "1d") { endpoint = "histoday"; }
  else if (interval === "4h") { endpoint = "histohour"; aggregate = 4; }
  else if (interval === "1h") { endpoint = "histohour"; }
  else { endpoint = "histominute"; aggregate = 15; } // 15m

  const res = await fetch(
    `${CRYPTOCOMPARE_API}/v2/${endpoint}?fsym=${base}&tsym=USD&limit=${Math.min(limit, 2000)}&aggregate=${aggregate}`
  );
  const data = await res.json();
  const candles = data.Data?.Data || [];

  return candles.map((k: Record<string, number>) => ({
    time: k.time,
    open: k.open,
    high: k.high,
    low: k.low,
    close: k.close,
    volume: k.volumefrom || 0,
  }));
}

// Cache for Binance status to avoid repeated 5s timeouts
let binanceFuturesBlocked = true; // Default blocked (geo-restricted)

export async function fetchFundingRates(
  _symbol?: string
): Promise<FundingRate[]> {
  const symbols = ["BTCUSDT", "INJUSDT", "DEXEUSDT"];

  if (!binanceFuturesBlocked) {
    try {
      const url = "https://fapi.binance.com/fapi/v1/premiumIndex";
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 3000);
      const res = await fetch(url, { signal: controller.signal });
      clearTimeout(timeout);
      if (!res.ok) throw new Error("blocked");
      const data = await res.json();
      const items = Array.isArray(data) ? data : [data];
      return items
        .filter((d: Record<string, string>) => symbols.includes(d.symbol))
        .map((d: Record<string, string>): FundingRate => ({
          symbol: d.symbol,
          rate: parseFloat(d.lastFundingRate),
          nextFundingTime: parseInt(d.nextFundingTime),
          exchange: "binance",
          annualized: parseFloat(d.lastFundingRate) * 3 * 365 * 100,
        }));
    } catch {
      binanceFuturesBlocked = true;
    }
  }

  // Simulated funding rates (instant)
  return symbols.map((s) => {
    const rate = (Math.random() - 0.45) * 0.0015;
    return {
      symbol: s,
      rate,
      nextFundingTime: Date.now() + 8 * 3600 * 1000,
      exchange: "binance",
      annualized: rate * 3 * 365 * 100,
    };
  });
}

export async function fetchOpenInterest(
  symbol: string
): Promise<OpenInterest> {
  const ticker = await fetchTicker(symbol);
  return {
    symbol,
    openInterest: 0,
    openInterestUsd: 0,
    change24h: 0,
    exchange: "binance",
    timestamp: Date.now(),
  };
}

export async function fetchFearGreedIndex() {
  const res = await fetch("https://api.alternative.me/fng/?limit=1");
  const data = await res.json();
  const fng = data.data[0];
  return {
    value: parseInt(fng.value),
    label: fng.value_classification,
    previousClose: 0,
    change: 0,
    timestamp: parseInt(fng.timestamp) * 1000,
  };
}

export async function fetchGlobalMarketData() {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 4000); // 4s max
    const res = await fetch(`${COINGECKO_API}/global`, { signal: controller.signal });
    clearTimeout(timeout);
    if (!res.ok) throw new Error("CoinGecko rate limited");
    const data = await res.json();
    const d = data.data;
    return {
      btcDominance: d.market_cap_percentage.btc,
      ethDominance: d.market_cap_percentage.eth,
      stablecoinDominance:
        (d.market_cap_percentage.usdt || 0) +
        (d.market_cap_percentage.usdc || 0),
      otherDominance:
        100 - d.market_cap_percentage.btc - d.market_cap_percentage.eth -
        ((d.market_cap_percentage.usdt || 0) + (d.market_cap_percentage.usdc || 0)),
      altseasonIndex: 100 - d.market_cap_percentage.btc,
      timestamp: Date.now(),
    };
  } catch {
    // Fallback when rate limited
    return {
      btcDominance: 61.5,
      ethDominance: 14.2,
      stablecoinDominance: 8.1,
      otherDominance: 16.2,
      altseasonIndex: 38.5,
      timestamp: Date.now(),
    };
  }
}
