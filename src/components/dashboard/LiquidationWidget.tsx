"use client";

import { useState, useEffect } from "react";
import { Card } from "@/components/common/Card";
import { formatCompact, formatPrice, timeAgo, cn } from "@/lib/utils/format";
import type { Liquidation } from "@/lib/types";

export function LiquidationWidget() {
  const [liquidations, setLiquidations] = useState<Liquidation[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function fetchLiqs() {
      try {
        const res = await fetch("/api/price?type=liquidations");
        const json = await res.json();
        if (json.data && active) {
          setLiquidations((prev) => {
            // Merge new liquidations with existing, keep latest 50
            const existing = new Set(prev.map((l) => `${l.timestamp}-${l.symbol}-${l.side}`));
            const newOnes = (json.data as Liquidation[]).filter(
              (l) => !existing.has(`${l.timestamp}-${l.symbol}-${l.side}`)
            );
            return [...newOnes, ...prev].slice(0, 50);
          });
          setLoading(false);
        }
      } catch { /* silent */ }
    }

    fetchLiqs();
    const timer = setInterval(fetchLiqs, 8000); // refresh every 8s

    return () => {
      active = false;
      clearInterval(timer);
    };
  }, []);

  const recent = liquidations.slice(0, 20);

  const totalLong = liquidations
    .filter((l) => l.side === "long")
    .reduce((sum, l) => sum + l.usdValue, 0);
  const totalShort = liquidations
    .filter((l) => l.side === "short")
    .reduce((sum, l) => sum + l.usdValue, 0);

  return (
    <Card
      title="Liquidations"
      subtitle="Real-time forced liquidations"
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
      {/* Summary bar */}
      <div className="flex items-center gap-2 mb-3">
        <div className="flex-1">
          <div className="flex justify-between text-xs mb-1">
            <span className="text-red-400">Longs: {formatCompact(totalLong)}</span>
            <span className="text-green-400">Shorts: {formatCompact(totalShort)}</span>
          </div>
          <div className="w-full h-2 bg-gray-800 rounded-full overflow-hidden flex">
            <div
              className="bg-red-500 h-full transition-all"
              style={{
                width: `${totalLong + totalShort > 0 ? (totalLong / (totalLong + totalShort)) * 100 : 50}%`,
              }}
            />
            <div className="bg-green-500 h-full flex-1" />
          </div>
        </div>
      </div>

      {/* Liquidation list */}
      <div className="space-y-1 max-h-60 overflow-y-auto">
        {recent.length === 0 && (
          <p className="text-xs text-gray-600 text-center py-4">
            {loading ? "Connecting..." : "No liquidations yet"}
          </p>
        )}
        {recent.map((liq, i) => (
          <div
            key={`${liq.timestamp}-${i}`}
            className={cn(
              "flex items-center justify-between py-1.5 px-2 rounded text-xs",
              i === 0 ? "bg-gray-800/40 animate-pulse" : "hover:bg-gray-800/30"
            )}
          >
            <div className="flex items-center gap-2">
              <span
                className={cn(
                  "w-1.5 h-1.5 rounded-full",
                  liq.side === "long" ? "bg-red-500" : "bg-green-500"
                )}
              />
              <span className="text-gray-300 font-medium">
                {liq.symbol.replace("USDT", "")}
              </span>
              <span
                className={cn(
                  "uppercase text-[10px] font-semibold",
                  liq.side === "long" ? "text-red-400" : "text-green-400"
                )}
              >
                {liq.side}
              </span>
              <span className="text-[10px] text-gray-600">{liq.exchange}</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-gray-400 font-mono text-[11px]">
                @{formatPrice(liq.price)}
              </span>
              <span className={cn(
                "font-mono font-semibold",
                liq.usdValue > 50000 ? "text-yellow-400" : "text-white"
              )}>
                {formatCompact(liq.usdValue)}
              </span>
              <span className="text-gray-600 w-12 text-right text-[10px]">
                {timeAgo(liq.timestamp)}
              </span>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}
