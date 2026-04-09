"use client";

import { useState, useEffect } from "react";
import { Card } from "@/components/common/Card";
import { formatPrice, formatCompact, cn } from "@/lib/utils/format";
import type { OrderBook } from "@/lib/types";

interface Props {
  token: string; // "BTC" | "INJ" | "DEXE"
}

export function TokenOrderBookWidget({ token }: Props) {
  const [orderBook, setOrderBook] = useState<OrderBook | null>(null);
  const [loading, setLoading] = useState(true);

  const symbol = `${token}USDT`;

  useEffect(() => {
    let active = true;

    async function fetchOB() {
      try {
        const res = await fetch(`/api/price?type=orderbook&symbol=${symbol}`);
        const json = await res.json();
        if (json.data && active) {
          setOrderBook(json.data);
          setLoading(false);
        }
      } catch { /* silent */ }
    }

    fetchOB();
    const timer = setInterval(fetchOB, 5000);
    return () => { active = false; clearInterval(timer); };
  }, [symbol]);

  const totalBidVol = orderBook?.bids.reduce((s, b) => s + b.total, 0) || 0;
  const totalAskVol = orderBook?.asks.reduce((s, a) => s + a.total, 0) || 0;
  const maxTotal = Math.max(
    ...(orderBook?.bids.map((b) => b.total) || [1]),
    ...(orderBook?.asks.map((a) => a.total) || [1])
  );

  return (
    <Card
      title={`${token} Order Book`}
      subtitle={orderBook ? `Spread: ${orderBook.spreadPercent.toFixed(4)}%` : "Loading..."}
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
      {/* Buy/Sell volume summary */}
      <div className="mb-3">
        <div className="flex justify-between text-xs mb-1">
          <span className="text-green-400">Buy: {formatCompact(totalBidVol)}</span>
          <span className="text-red-400">Sell: {formatCompact(totalAskVol)}</span>
        </div>
        <div className="w-full h-2.5 bg-gray-800 rounded-full overflow-hidden flex">
          <div
            className="bg-green-500 h-full transition-all"
            style={{
              width: `${totalBidVol + totalAskVol > 0 ? (totalBidVol / (totalBidVol + totalAskVol)) * 100 : 50}%`,
            }}
          />
          <div className="bg-red-500 h-full flex-1" />
        </div>
        <div className="flex justify-between text-[10px] text-gray-600 mt-1">
          <span>Bids {((totalBidVol / (totalBidVol + totalAskVol || 1)) * 100).toFixed(1)}%</span>
          <span>Asks {((totalAskVol / (totalBidVol + totalAskVol || 1)) * 100).toFixed(1)}%</span>
        </div>
      </div>

      {!orderBook ? (
        <p className="text-xs text-gray-600 text-center py-8">Loading order book...</p>
      ) : (
        <div className="grid grid-cols-2 gap-2">
          {/* Bids (Buy) */}
          <div>
            <div className="grid grid-cols-3 text-[10px] text-gray-500 uppercase tracking-wide mb-1 px-1">
              <span>Price</span>
              <span className="text-right">Qty</span>
              <span className="text-right">Total</span>
            </div>
            <div className="space-y-px">
              {orderBook.bids.slice(0, 10).map((bid, i) => (
                <div key={i} className="relative grid grid-cols-3 py-1 px-1 text-[11px]">
                  <div
                    className="absolute inset-0 bg-green-500/10 rounded-sm"
                    style={{ width: `${(bid.total / maxTotal) * 100}%` }}
                  />
                  <span className="text-green-400 font-mono relative z-10">
                    {formatPrice(bid.price).replace("$", "")}
                  </span>
                  <span className="text-gray-400 font-mono text-right relative z-10">
                    {bid.quantity < 1 ? bid.quantity.toFixed(4) : bid.quantity.toFixed(2)}
                  </span>
                  <span className="text-gray-300 font-mono text-right relative z-10">
                    {formatCompact(bid.total).replace("$", "")}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Asks (Sell) */}
          <div>
            <div className="grid grid-cols-3 text-[10px] text-gray-500 uppercase tracking-wide mb-1 px-1">
              <span>Price</span>
              <span className="text-right">Qty</span>
              <span className="text-right">Total</span>
            </div>
            <div className="space-y-px">
              {orderBook.asks.slice(0, 10).map((ask, i) => (
                <div key={i} className="relative grid grid-cols-3 py-1 px-1 text-[11px]">
                  <div
                    className="absolute inset-0 bg-red-500/10 rounded-sm right-0"
                    style={{ width: `${(ask.total / maxTotal) * 100}%`, marginLeft: "auto" }}
                  />
                  <span className="text-red-400 font-mono relative z-10">
                    {formatPrice(ask.price).replace("$", "")}
                  </span>
                  <span className="text-gray-400 font-mono text-right relative z-10">
                    {ask.quantity < 1 ? ask.quantity.toFixed(4) : ask.quantity.toFixed(2)}
                  </span>
                  <span className="text-gray-300 font-mono text-right relative z-10">
                    {formatCompact(ask.total).replace("$", "")}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </Card>
  );
}
