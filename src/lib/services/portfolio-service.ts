// Layer 7 — Portfolio & Risk Management Service

import type {
  Position,
  DCAEntry,
  PortfolioAsset,
  ScenarioResult,
} from "@/lib/types";

export function calculatePnL(position: Position): Position {
  const direction = position.side === "long" ? 1 : -1;
  const priceDiff = (position.currentPrice - position.entryPrice) * direction;
  const pnl = priceDiff * position.quantity * position.leverage;
  const pnlPercent = (priceDiff / position.entryPrice) * 100 * position.leverage;

  let riskReward: number | undefined;
  if (position.stopLoss && position.takeProfit) {
    const risk = Math.abs(position.entryPrice - position.stopLoss);
    const reward = Math.abs(position.takeProfit - position.entryPrice);
    riskReward = risk > 0 ? reward / risk : 0;
  }

  return { ...position, pnl, pnlPercent, riskReward };
}

export function calculateRiskReward(
  entry: number,
  stopLoss: number,
  takeProfit: number,
  side: "long" | "short" = "long"
): { riskReward: number; riskPercent: number; rewardPercent: number } {
  const direction = side === "long" ? 1 : -1;
  const risk = Math.abs(entry - stopLoss) * direction;
  const reward = Math.abs(takeProfit - entry) * direction;
  return {
    riskReward: risk > 0 ? reward / risk : 0,
    riskPercent: (risk / entry) * 100,
    rewardPercent: (reward / entry) * 100,
  };
}

export function calculateDCA(entries: DCAEntry["entries"]): {
  averageCost: number;
  totalInvested: number;
  totalQuantity: number;
} {
  const totalInvested = entries.reduce(
    (sum, e) => sum + e.price * e.quantity,
    0
  );
  const totalQuantity = entries.reduce((sum, e) => sum + e.quantity, 0);
  return {
    averageCost: totalQuantity > 0 ? totalInvested / totalQuantity : 0,
    totalInvested,
    totalQuantity,
  };
}

export function calculatePortfolioAllocation(
  assets: PortfolioAsset[]
): PortfolioAsset[] {
  const totalValue = assets.reduce((sum, a) => sum + a.value, 0);
  return assets.map((a) => ({
    ...a,
    allocation: totalValue > 0 ? (a.value / totalValue) * 100 : 0,
    pnl: (a.currentPrice - a.averageCost) * a.quantity,
    pnlPercent:
      a.averageCost > 0
        ? ((a.currentPrice - a.averageCost) / a.averageCost) * 100
        : 0,
  }));
}

export function runScenario(
  positions: Position[],
  btcPriceScenario: number,
  correlations: Record<string, number> = {}
): ScenarioResult {
  const currentBtcPrice = positions.find((p) =>
    p.symbol.includes("BTC")
  )?.currentPrice || 65000;
  const btcChange = (btcPriceScenario - currentBtcPrice) / currentBtcPrice;

  const positionBreakdown = positions.map((p) => {
    const corr = correlations[p.symbol] || (p.symbol.includes("BTC") ? 1 : 0.7);
    const estimatedChange = btcChange * corr;
    const newPrice = p.currentPrice * (1 + estimatedChange);
    const direction = p.side === "long" ? 1 : -1;
    const pnl =
      (newPrice - p.entryPrice) * direction * p.quantity * p.leverage;

    return {
      symbol: p.symbol,
      value: newPrice * p.quantity,
      pnl,
    };
  });

  const totalValue = positionBreakdown.reduce((sum, p) => sum + p.value, 0);
  const totalPnl = positionBreakdown.reduce((sum, p) => sum + p.pnl, 0);
  const totalInvested = positions.reduce(
    (sum, p) => sum + p.entryPrice * p.quantity,
    0
  );

  return {
    btcPrice: btcPriceScenario,
    portfolioValue: totalValue,
    pnl: totalPnl,
    pnlPercent: totalInvested > 0 ? (totalPnl / totalInvested) * 100 : 0,
    positionBreakdown,
  };
}

export function calculateMaxDrawdown(
  equityCurve: number[]
): { maxDrawdown: number; maxDrawdownPercent: number } {
  let peak = equityCurve[0];
  let maxDrawdown = 0;
  let maxDrawdownPercent = 0;

  for (const equity of equityCurve) {
    if (equity > peak) peak = equity;
    const drawdown = peak - equity;
    const drawdownPercent = (drawdown / peak) * 100;
    if (drawdown > maxDrawdown) {
      maxDrawdown = drawdown;
      maxDrawdownPercent = drawdownPercent;
    }
  }

  return { maxDrawdown, maxDrawdownPercent };
}

export function generatePositionId(): string {
  return `pos_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}
