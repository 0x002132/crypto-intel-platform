"use client";

import { useState, useEffect } from "react";
import { Card } from "@/components/common/Card";
import { formatPrice, formatCompact, cn } from "@/lib/utils/format";

interface LimitOrderCluster {
  price: number;
  quantity: number;
  totalUsd: number;
  orderCount: number;
  percentFromPrice: number;
}

interface LimitOrderData {
  symbol: string;
  currentPrice: number;
  topBuyLimits: LimitOrderCluster[];
  topSellLimits: LimitOrderCluster[];
  totalBuyVolume: number;
  totalSellVolume: number;
  totalBuyUsd: number;
  totalSellUsd: number;
  timestamp: number;
}

interface Props {
  token: string;
}

function formatQty(qty: number, token: string): string {
  if (token === "BTC") {
    return qty >= 1 ? qty.toFixed(2) : qty.toFixed(4);
  }
  if (qty >= 1000) return `${(qty / 1000).toFixed(1)}K`;
  return qty.toFixed(0);
}

export function TokenLimitOrderWidget({ token }: Props) {
  const [data, setData] = useState<LimitOrderData | null>(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<"buy" | "sell">("buy");

  const symbol = `${token}USDT`;

  useEffect(() => {
    let active = true;

    async function fetchData() {
      try {
        const res = await fetch(`/api/price?type=limit-orders&symbol=${symbol}`);
        const json = await res.json();
        if (json.data && active) {
          setData(json.data);
          setLoading(false);
        }
      } catch { /* silent */ }
    }

    fetchData();
    const timer = setInterval(fetchData, 10000);
    return () => { active = false; clearInterval(timer); };
  }, [symbol]);

  const clusters = tab === "buy" ? data?.topBuyLimits : data?.topSellLimits;
  const maxUsd = clusters ? Math.max(...clusters.map((c) => c.totalUsd)) : 1;

  return (
    <Card
      title={`${token} Limit Orders`}
      subtitle="Harga dengan limit order terbanyak"
      headerAction={
        <div className="flex items-center gap-1">
          <span className={cn(
            "w-2 h-2 rounded-full",
            loading ? "bg-yellow-500 animate-pulse" : "bg-green-500"
          )} />
          <span className="text-[10px] text-gray-500">
            {loading ? "Loading..." : "Live"}
          </span>
        </div>
      }
    >
      {/* Current price */}
      {data && (
        <div className="text-center mb-3 py-2 bg-gray-800/50 rounded-lg">
          <span className="text-[10px] text-gray-500 uppercase tracking-wide">Harga Saat Ini</span>
          <div className="text-base font-bold text-white font-mono">{formatPrice(data.currentPrice)}</div>
        </div>
      )}

      {/* Buy/Sell tab */}
      <div className="flex gap-1 mb-3">
        <button
          onClick={() => setTab("buy")}
          className={cn(
            "flex-1 py-1.5 rounded text-xs font-semibold transition-colors",
            tab === "buy"
              ? "bg-green-500/20 text-green-400 border border-green-500/30"
              : "text-gray-500 hover:text-gray-300 hover:bg-gray-800/50"
          )}
        >
          BUY Limits
          {data && (
            <span className="ml-1 text-[10px] text-gray-500">
              ({formatCompact(data.totalBuyUsd)})
            </span>
          )}
        </button>
        <button
          onClick={() => setTab("sell")}
          className={cn(
            "flex-1 py-1.5 rounded text-xs font-semibold transition-colors",
            tab === "sell"
              ? "bg-red-500/20 text-red-400 border border-red-500/30"
              : "text-gray-500 hover:text-gray-300 hover:bg-gray-800/50"
          )}
        >
          SELL Limits
          {data && (
            <span className="ml-1 text-[10px] text-gray-500">
              ({formatCompact(data.totalSellUsd)})
            </span>
          )}
        </button>
      </div>

      {/* Buy vs Sell ratio */}
      {data && (
        <div className="mb-3">
          <div className="flex justify-between text-[10px] text-gray-500 mb-1">
            <span>Buy: {formatCompact(data.totalBuyUsd)}</span>
            <span>Sell: {formatCompact(data.totalSellUsd)}</span>
          </div>
          <div className="w-full h-2 bg-gray-800 rounded-full overflow-hidden flex">
            <div
              className="bg-green-500 h-full transition-all"
              style={{
                width: `${(data.totalBuyUsd / (data.totalBuyUsd + data.totalSellUsd || 1)) * 100}%`,
              }}
            />
            <div className="bg-red-500 h-full flex-1" />
          </div>
        </div>
      )}

      {/* Table header */}
      <div className="grid grid-cols-5 gap-1 text-[10px] text-gray-500 uppercase tracking-wide mb-1 px-2">
        <span>#</span>
        <span>Harga</span>
        <span className="text-right">Qty ({token})</span>
        <span className="text-right">Total USD</span>
        <span className="text-right">Orders</span>
      </div>

      {/* Clusters list */}
      <div className="space-y-0.5 max-h-[320px] overflow-y-auto">
        {!clusters || clusters.length === 0 ? (
          <p className="text-xs text-gray-600 text-center py-4">
            {loading ? "Loading limit orders..." : "No data"}
          </p>
        ) : (
          clusters.map((cluster, i) => (
            <div
              key={`${cluster.price}-${i}`}
              className="relative grid grid-cols-5 gap-1 py-1.5 px-2 rounded text-xs hover:bg-gray-800/30"
            >
              {/* Background bar */}
              <div
                className={cn(
                  "absolute inset-0 rounded opacity-15",
                  tab === "buy" ? "bg-green-500" : "bg-red-500"
                )}
                style={{ width: `${(cluster.totalUsd / maxUsd) * 100}%` }}
              />

              {/* Rank */}
              <span className={cn(
                "relative z-10 font-bold",
                i === 0
                  ? "text-yellow-400"
                  : i < 3
                    ? "text-orange-400"
                    : "text-gray-500"
              )}>
                {i + 1}
              </span>

              {/* Price */}
              <span className={cn(
                "relative z-10 font-mono font-medium",
                tab === "buy" ? "text-green-400" : "text-red-400"
              )}>
                {formatPrice(cluster.price).replace("$", "")}
                <span className="text-[9px] text-gray-600 ml-0.5">
                  ({cluster.percentFromPrice.toFixed(1)}%)
                </span>
              </span>

              {/* Quantity */}
              <span className="relative z-10 text-gray-300 font-mono text-right">
                {formatQty(cluster.quantity, token)}
              </span>

              {/* Total USD */}
              <span className={cn(
                "relative z-10 font-mono font-semibold text-right",
                cluster.totalUsd > (token === "BTC" ? 1000000 : 100000)
                  ? "text-yellow-400"
                  : "text-white"
              )}>
                {formatCompact(cluster.totalUsd)}
              </span>

              {/* Order count */}
              <span className="relative z-10 text-gray-500 text-right">
                {cluster.orderCount}
              </span>
            </div>
          ))
        )}
      </div>

      {/* Legend */}
      {clusters && clusters.length > 0 && (
        <div className="mt-2 pt-2 border-t border-gray-800">
          <div className="flex items-center gap-2 text-[10px] text-gray-600">
            <span className="w-2 h-2 rounded-full bg-yellow-400" />
            <span>= Wall besar (support/resistance kuat)</span>
          </div>
        </div>
      )}
    </Card>
  );
}
