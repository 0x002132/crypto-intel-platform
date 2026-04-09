// Layer 5 — Technical Analysis Engine

import type {
  Candle,
  TechnicalIndicators,
  PatternDetection,
  Divergence,
  WyckoffPhase,
  Timeframe,
} from "@/lib/types";

// ============ INDICATOR CALCULATIONS ============

export function calculateRSI(closes: number[], period: number = 14): number {
  if (closes.length < period + 1) return 50;
  let gains = 0;
  let losses = 0;

  for (let i = closes.length - period; i < closes.length; i++) {
    const diff = closes[i] - closes[i - 1];
    if (diff > 0) gains += diff;
    else losses -= diff;
  }

  const avgGain = gains / period;
  const avgLoss = losses / period;
  if (avgLoss === 0) return 100;
  const rs = avgGain / avgLoss;
  return 100 - 100 / (1 + rs);
}

export function calculateEMA(
  data: number[],
  period: number
): number[] {
  const multiplier = 2 / (period + 1);
  const ema: number[] = [data[0]];

  for (let i = 1; i < data.length; i++) {
    ema.push((data[i] - ema[i - 1]) * multiplier + ema[i - 1]);
  }
  return ema;
}

export function calculateSMA(
  data: number[],
  period: number
): number[] {
  const sma: number[] = [];
  for (let i = 0; i < data.length; i++) {
    if (i < period - 1) {
      sma.push(0);
      continue;
    }
    const slice = data.slice(i - period + 1, i + 1);
    sma.push(slice.reduce((a, b) => a + b, 0) / period);
  }
  return sma;
}

export function calculateMACD(
  closes: number[],
  fast: number = 12,
  slow: number = 26,
  signal: number = 9
): { macd: number; signal: number; histogram: number } {
  const emaFast = calculateEMA(closes, fast);
  const emaSlow = calculateEMA(closes, slow);
  const macdLine = emaFast.map((v, i) => v - emaSlow[i]);
  const signalLine = calculateEMA(macdLine, signal);
  const last = macdLine.length - 1;
  return {
    macd: macdLine[last],
    signal: signalLine[last],
    histogram: macdLine[last] - signalLine[last],
  };
}

export function calculateBollingerBands(
  closes: number[],
  period: number = 20,
  stdDev: number = 2
): { upper: number; middle: number; lower: number } {
  const sma = calculateSMA(closes, period);
  const middle = sma[sma.length - 1];
  const slice = closes.slice(-period);
  const variance =
    slice.reduce((sum, v) => sum + Math.pow(v - middle, 2), 0) / period;
  const sd = Math.sqrt(variance);

  return {
    upper: middle + stdDev * sd,
    middle,
    lower: middle - stdDev * sd,
  };
}

export function calculateATR(
  candles: Candle[],
  period: number = 14
): number {
  if (candles.length < period + 1) return 0;
  const trueRanges: number[] = [];

  for (let i = 1; i < candles.length; i++) {
    const tr = Math.max(
      candles[i].high - candles[i].low,
      Math.abs(candles[i].high - candles[i - 1].close),
      Math.abs(candles[i].low - candles[i - 1].close)
    );
    trueRanges.push(tr);
  }

  return (
    trueRanges.slice(-period).reduce((a, b) => a + b, 0) / period
  );
}

// ============ FULL INDICATOR SET ============

export function calculateAllIndicators(
  candles: Candle[],
  symbol: string,
  timeframe: Timeframe
): TechnicalIndicators {
  const closes = candles.map((c) => c.close);
  const volumes = candles.map((c) => c.volume);
  const ema20 = calculateEMA(closes, 20);
  const ema50 = calculateEMA(closes, 50);
  const ema100 = calculateEMA(closes, 100);
  const ema200 = calculateEMA(closes, 200);
  const sma20 = calculateSMA(closes, 20);
  const sma50 = calculateSMA(closes, 50);
  const sma200 = calculateSMA(closes, 200);
  const volumeSma = calculateSMA(volumes, 20);

  return {
    symbol,
    timeframe,
    rsi: calculateRSI(closes),
    macd: calculateMACD(closes),
    ema: {
      ema20: ema20[ema20.length - 1],
      ema50: ema50[ema50.length - 1],
      ema100: ema100[ema100.length - 1],
      ema200: ema200[ema200.length - 1],
    },
    sma: {
      sma20: sma20[sma20.length - 1],
      sma50: sma50[sma50.length - 1],
      sma200: sma200[sma200.length - 1],
    },
    bollingerBands: calculateBollingerBands(closes),
    atr: calculateATR(candles),
    volume: volumes[volumes.length - 1],
    volumeSma: volumeSma[volumeSma.length - 1],
    timestamp: candles[candles.length - 1]?.time || Date.now(),
  };
}

// ============ PATTERN DETECTION ============

export function detectPatterns(
  candles: Candle[],
  symbol: string,
  timeframe: Timeframe
): PatternDetection[] {
  const patterns: PatternDetection[] = [];
  const len = candles.length;
  if (len < 50) return patterns;

  // Double Bottom
  const lows = candles.slice(-50).map((c) => c.low);
  const minLow = Math.min(...lows);
  const minIdx = lows.indexOf(minLow);
  const secondMinIdx = lows.findIndex(
    (l, i) =>
      i !== minIdx &&
      Math.abs(i - minIdx) > 5 &&
      Math.abs(l - minLow) / minLow < 0.02
  );
  if (secondMinIdx !== -1 && minIdx < secondMinIdx) {
    patterns.push({
      symbol,
      timeframe,
      pattern: "Double Bottom",
      type: "bullish",
      confidence: 0.7,
      priceTarget: candles[len - 1].close * 1.05,
      detectedAt: Date.now(),
    });
  }

  // Double Top
  const highs = candles.slice(-50).map((c) => c.high);
  const maxHigh = Math.max(...highs);
  const maxIdx = highs.indexOf(maxHigh);
  const secondMaxIdx = highs.findIndex(
    (h, i) =>
      i !== maxIdx &&
      Math.abs(i - maxIdx) > 5 &&
      Math.abs(h - maxHigh) / maxHigh < 0.02
  );
  if (secondMaxIdx !== -1 && maxIdx < secondMaxIdx) {
    patterns.push({
      symbol,
      timeframe,
      pattern: "Double Top",
      type: "bearish",
      confidence: 0.7,
      priceTarget: candles[len - 1].close * 0.95,
      detectedAt: Date.now(),
    });
  }

  // Engulfing candle
  const prev = candles[len - 2];
  const curr = candles[len - 1];
  if (prev && curr) {
    if (
      prev.close < prev.open &&
      curr.close > curr.open &&
      curr.open <= prev.close &&
      curr.close >= prev.open
    ) {
      patterns.push({
        symbol,
        timeframe,
        pattern: "Bullish Engulfing",
        type: "bullish",
        confidence: 0.65,
        detectedAt: Date.now(),
      });
    }
    if (
      prev.close > prev.open &&
      curr.close < curr.open &&
      curr.open >= prev.close &&
      curr.close <= prev.open
    ) {
      patterns.push({
        symbol,
        timeframe,
        pattern: "Bearish Engulfing",
        type: "bearish",
        confidence: 0.65,
        detectedAt: Date.now(),
      });
    }
  }

  return patterns;
}

// ============ DIVERGENCE SCANNER ============

export function scanDivergences(
  candles: Candle[],
  symbol: string,
  timeframe: Timeframe
): Divergence[] {
  const divergences: Divergence[] = [];
  const closes = candles.map((c) => c.close);
  if (closes.length < 30) return divergences;

  // Find swing lows and highs
  const swingLows: { idx: number; price: number; rsi: number }[] = [];
  const swingHighs: { idx: number; price: number; rsi: number }[] = [];

  for (let i = 5; i < closes.length - 5; i++) {
    const rsi = calculateRSI(closes.slice(0, i + 1));
    const isSwingLow =
      closes[i] <= Math.min(...closes.slice(i - 5, i)) &&
      closes[i] <= Math.min(...closes.slice(i + 1, i + 6));
    const isSwingHigh =
      closes[i] >= Math.max(...closes.slice(i - 5, i)) &&
      closes[i] >= Math.max(...closes.slice(i + 1, i + 6));

    if (isSwingLow) swingLows.push({ idx: i, price: closes[i], rsi });
    if (isSwingHigh) swingHighs.push({ idx: i, price: closes[i], rsi });
  }

  // Bullish divergence: lower lows in price, higher lows in RSI
  for (let i = 1; i < swingLows.length; i++) {
    if (
      swingLows[i].price < swingLows[i - 1].price &&
      swingLows[i].rsi > swingLows[i - 1].rsi
    ) {
      divergences.push({
        symbol,
        timeframe,
        indicator: "RSI",
        type: "bullish",
        priceStart: swingLows[i - 1].price,
        priceEnd: swingLows[i].price,
        indicatorStart: swingLows[i - 1].rsi,
        indicatorEnd: swingLows[i].rsi,
        confidence: 0.7,
        timestamp: Date.now(),
      });
    }
  }

  // Bearish divergence: higher highs in price, lower highs in RSI
  for (let i = 1; i < swingHighs.length; i++) {
    if (
      swingHighs[i].price > swingHighs[i - 1].price &&
      swingHighs[i].rsi < swingHighs[i - 1].rsi
    ) {
      divergences.push({
        symbol,
        timeframe,
        indicator: "RSI",
        type: "bearish",
        priceStart: swingHighs[i - 1].price,
        priceEnd: swingHighs[i].price,
        indicatorStart: swingHighs[i - 1].rsi,
        indicatorEnd: swingHighs[i].rsi,
        confidence: 0.7,
        timestamp: Date.now(),
      });
    }
  }

  return divergences;
}

// ============ WYCKOFF PHASE IDENTIFIER ============

export function identifyWyckoffPhase(
  candles: Candle[]
): WyckoffPhase {
  const len = candles.length;
  if (len < 50) {
    return {
      symbol: "",
      phase: "accumulation",
      confidence: 0,
      volumeProfile: "decreasing",
      timestamp: Date.now(),
    };
  }

  const closes = candles.slice(-50).map((c) => c.close);
  const volumes = candles.slice(-50).map((c) => c.volume);

  const priceChange =
    (closes[closes.length - 1] - closes[0]) / closes[0];
  const avgVolFirst = volumes.slice(0, 25).reduce((a, b) => a + b, 0) / 25;
  const avgVolSecond = volumes.slice(25).reduce((a, b) => a + b, 0) / 25;
  const volumeProfile: WyckoffPhase["volumeProfile"] =
    avgVolSecond > avgVolFirst * 1.5
      ? "climactic"
      : avgVolSecond > avgVolFirst
      ? "increasing"
      : "decreasing";

  // Simple phase detection
  const priceRange = Math.max(...closes) - Math.min(...closes);
  const rangePercent = priceRange / closes[0];

  let phase: WyckoffPhase["phase"];
  let confidence: number;

  if (rangePercent < 0.1 && priceChange > -0.03 && priceChange < 0.03) {
    phase = volumeProfile === "decreasing" ? "accumulation" : "distribution";
    confidence = 0.6;
  } else if (priceChange > 0.05 && volumeProfile !== "decreasing") {
    phase = "markup";
    confidence = 0.7;
  } else if (priceChange < -0.05 && volumeProfile !== "decreasing") {
    phase = "markdown";
    confidence = 0.7;
  } else {
    phase = priceChange > 0 ? "markup" : "markdown";
    confidence = 0.4;
  }

  return {
    symbol: "",
    phase,
    confidence,
    volumeProfile,
    timestamp: Date.now(),
  };
}

// ============ FIBONACCI ============

export function calculateFibonacciLevels(
  swingHigh: number,
  swingLow: number
): Record<string, number> {
  const diff = swingHigh - swingLow;
  return {
    "0.0": swingHigh,
    "0.236": swingHigh - diff * 0.236,
    "0.382": swingHigh - diff * 0.382,
    "0.5": swingHigh - diff * 0.5,
    "0.618": swingHigh - diff * 0.618,
    "0.786": swingHigh - diff * 0.786,
    "1.0": swingLow,
    "1.272": swingLow - diff * 0.272,
    "1.618": swingLow - diff * 0.618,
  };
}
