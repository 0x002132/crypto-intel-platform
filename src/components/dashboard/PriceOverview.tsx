"use client";

import { useAppStore } from "@/lib/stores/app-store";
import { Card, StatCard } from "@/components/common/Card";
import { formatPrice, formatPercent, formatCompact, formatVolume } from "@/lib/utils/format";

export function PriceOverview() {
  const { tickers, selectedSymbol, fearGreedIndex, dominance } = useAppStore();
  const ticker = tickers[selectedSymbol];
  const displaySymbol = selectedSymbol.replace("USDT", "");

  return (
    <div className="space-y-4">
      {/* Main Price Card */}
      <Card title={`${displaySymbol}/USDT`} subtitle="Real-time price">
        {ticker ? (
          <div className="space-y-3">
            <div className="flex items-baseline gap-3">
              <span className="text-3xl font-bold text-white font-mono">
                {formatPrice(ticker.price)}
              </span>
              <span
                className={`text-lg font-semibold ${
                  ticker.changePercent24h >= 0 ? "text-green-400" : "text-red-400"
                }`}
              >
                {formatPercent(ticker.changePercent24h)}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <span className="text-gray-500">24h High</span>
                <span className="block text-gray-200 font-mono">{formatPrice(ticker.high24h)}</span>
              </div>
              <div>
                <span className="text-gray-500">24h Low</span>
                <span className="block text-gray-200 font-mono">{formatPrice(ticker.low24h)}</span>
              </div>
              <div>
                <span className="text-gray-500">24h Volume</span>
                <span className="block text-gray-200 font-mono">{formatVolume(ticker.volume24h)} {displaySymbol}</span>
              </div>
              <div>
                <span className="text-gray-500">Volume (USD)</span>
                <span className="block text-gray-200 font-mono">{formatCompact(ticker.quoteVolume24h)}</span>
              </div>
            </div>
          </div>
        ) : (
          <div className="h-24 flex items-center justify-center text-gray-600">
            Connecting to market data...
          </div>
        )}
      </Card>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-3">
        <StatCard
          label="Fear & Greed"
          value={fearGreedIndex ? `${fearGreedIndex.value}` : "--"}
          change={fearGreedIndex?.label}
          className={
            fearGreedIndex
              ? fearGreedIndex.value <= 25
                ? "border-red-500/30"
                : fearGreedIndex.value >= 75
                ? "border-green-500/30"
                : ""
              : ""
          }
        />
        <StatCard
          label="BTC Dominance"
          value={dominance ? `${dominance.btcDominance.toFixed(1)}%` : "--"}
          change={
            dominance
              ? dominance.altseasonIndex > 60
                ? "Altseason likely"
                : "BTC dominant"
              : undefined
          }
        />
      </div>
    </div>
  );
}
