"use client";

import { useState, useEffect } from "react";
import { TokenNetflowWidget } from "./TokenNetflowWidget";
import { TokenLiquidationsWidget } from "./TokenLiquidationsWidget";
import { TokenOrderBookWidget } from "./TokenOrderBookWidget";
import { TokenLimitOrderWidget } from "./TokenLimitOrderWidget";
import { formatPrice, formatPercent, cn } from "@/lib/utils/format";

interface Props {
  token: string; // "BTC" | "INJ" | "DEXE"
}

export function TokenDashboard({ token }: Props) {
  const [price, setPrice] = useState<number>(0);
  const [change, setChange] = useState<number>(0);

  useEffect(() => {
    let active = true;

    async function fetchPrice() {
      try {
        const res = await fetch(`/api/price?type=ticker&symbol=${token}USDT`);
        const json = await res.json();
        if (json.data && active) {
          setPrice(json.data.price);
          setChange(json.data.changePercent24h);
        }
      } catch { /* silent */ }
    }

    fetchPrice();
    const timer = setInterval(fetchPrice, 2000); // 2s fast update
    return () => { active = false; clearInterval(timer); };
  }, [token]);

  return (
    <div>
      {/* Token header */}
      <div className="flex items-center gap-4 mb-4 bg-gray-900 border border-gray-800 rounded-xl p-4">
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
          <span className="text-white font-bold text-sm">{token.slice(0, 2)}</span>
        </div>
        <div>
          <h2 className="text-xl font-bold text-white">{token}/USDT</h2>
          <div className="flex items-center gap-2">
            <span className="text-lg text-gray-200 font-mono">
              {price > 0 ? formatPrice(price) : "..."}
            </span>
            <span className={cn(
              "text-sm font-semibold",
              change >= 0 ? "text-green-400" : "text-red-400"
            )}>
              {change !== 0 ? formatPercent(change) : ""}
            </span>
          </div>
        </div>
      </div>

      {/* Row 1 — 3 widgets */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4">
        <TokenNetflowWidget token={token} />
        <TokenLiquidationsWidget token={token} />
        <TokenOrderBookWidget token={token} />
      </div>

      {/* Row 2 — Limit Order Clusters */}
      <div className="grid grid-cols-1 lg:grid-cols-1 gap-4">
        <TokenLimitOrderWidget token={token} />
      </div>
    </div>
  );
}
