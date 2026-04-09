"use client";

import { useState, useEffect } from "react";
import { Card } from "@/components/common/Card";
import { formatCompact, formatPrice, timeAgo, cn } from "@/lib/utils/format";
import type { Liquidation } from "@/lib/types";

interface Props {
  token: string; // "BTC" | "INJ" | "DEXE"
}

export function TokenLiquidationsWidget({ token }: Props) {
  const [liquidations, setLiquidations] = useState<Liquidation[]>([]);
  const [loading, setLoading] = useState(true);

  const symbol = `${token}USDT`;

  useEffect(() => {
    let active = true;

    async function fetchLiqs() {
      try {
        const res = await fetch("/api/price?type=liquidations");
        const json = await res.json();
        if (json.data && active) {
          // Filter for this token only
          const tokenLiqs = (json.data as Liquidation[]).filter(
            (l) => l.symbol === symbol
          );
          setLiquidations((prev) => {
            const existing = new Set(prev.map((l) => `${l.timestamp}-${l.side}`));
            const newOnes = tokenLiqs.filter(
              (l) => !existing.has(`${l.timestamp}-${l.side}`)
            );
            return [...newOnes, ...prev].slice(0, 30);
          });
          setLoading(false);
        }
      } catch { /* silent */ }
    }

    fetchLiqs();
    const timer = setInterval(fetchLiqs, 8000);
    return () => { active = false; clearInterval(timer); };
  }, [symbol]);

  const totalLong = liquidations
    .filter((l) => l.side === "long")
    .reduce((sum, l) => sum + l.usdValue, 0);
  const totalShort = liquidations
    .filter((l) => l.side === "short")
    .reduce((sum, l) => sum + l.usdValue, 0);
  const longCount = liquidations.filter((l) => l.side === "long").length;
  const shortCount = liquidations.filter((l) => l.side === "short").length;

  return (
    <Card
      title={`${token} Liquidations`}
      subtitle="Long (Sell) vs Short (Buy) liquidations"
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
      {/* Buy/Sell summary */}
      <div className="grid grid-cols-2 gap-3 mb-3">
        <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-2.5">
          <div className="text-[10px] text-red-400 uppercase tracking-wide mb-1">Long Liquidated (Sell)</div>
          <div className="text-lg font-bold text-red-400">{formatCompact(totalLong)}</div>
          <div className="text-[10px] text-gray-500">{longCount} positions</div>
        </div>
        <div className="bg-green-500/10 border border-green-500/20 rounded-lg p-2.5">
          <div className="text-[10px] text-green-400 uppercase tracking-wide mb-1">Short Liquidated (Buy)</div>
          <div className="text-lg font-bold text-green-400">{formatCompact(totalShort)}</div>
          <div className="text-[10px] text-gray-500">{shortCount} positions</div>
        </div>
      </div>

      {/* Ratio bar */}
      <div className="mb-3">
        <div className="w-full h-2.5 bg-gray-800 rounded-full overflow-hidden flex">
          <div
            className="bg-red-500 h-full transition-all"
            style={{
              width: `${totalLong + totalShort > 0 ? (totalLong / (totalLong + totalShort)) * 100 : 50}%`,
            }}
          />
          <div className="bg-green-500 h-full flex-1" />
        </div>
        <div className="flex justify-between text-[10px] text-gray-600 mt-1">
          <span>Long {((totalLong / (totalLong + totalShort || 1)) * 100).toFixed(1)}%</span>
          <span>Short {((totalShort / (totalLong + totalShort || 1)) * 100).toFixed(1)}%</span>
        </div>
      </div>

      {/* Liquidation list */}
      <div className="space-y-1 max-h-52 overflow-y-auto">
        {liquidations.length === 0 && (
          <p className="text-xs text-gray-600 text-center py-4">
            {loading ? "Connecting..." : "No liquidations yet"}
          </p>
        )}
        {liquidations.map((liq, i) => (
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
              <span
                className={cn(
                  "uppercase text-[10px] font-semibold w-10",
                  liq.side === "long" ? "text-red-400" : "text-green-400"
                )}
              >
                {liq.side === "long" ? "SELL" : "BUY"}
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
