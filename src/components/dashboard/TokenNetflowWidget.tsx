"use client";

import { useState, useEffect } from "react";
import { Card } from "@/components/common/Card";
import { formatCompact, cn } from "@/lib/utils/format";
import type { ExchangeFlow } from "@/lib/types";

interface Props {
  token: string; // "BTC" | "INJ" | "DEXE"
}

export function TokenNetflowWidget({ token }: Props) {
  const [flows, setFlows] = useState<ExchangeFlow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function fetchFlows() {
      try {
        const res = await fetch(`/api/onchain?type=exchange-flow&token=${token}`);
        const json = await res.json();
        if (json.data && active) {
          setFlows(json.data);
          setLoading(false);
        }
      } catch { /* silent */ }
    }

    fetchFlows();
    const timer = setInterval(fetchFlows, 15000);
    return () => { active = false; clearInterval(timer); };
  }, [token]);

  const totalInflow = flows.reduce((s, f) => s + f.inflowUsd, 0);
  const totalOutflow = flows.reduce((s, f) => s + f.outflowUsd, 0);
  const netflow = totalInflow - totalOutflow;

  return (
    <Card
      title={`${token} Exchange Netflow`}
      subtitle={netflow !== 0 ? `Net: ${formatCompact(netflow)} ${netflow > 0 ? "(Sell Pressure)" : "(Buy Pressure)"}` : "Loading..."}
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
      <div className="mb-3">
        <div className="flex justify-between text-xs mb-1">
          <span className="text-green-400">Buy (Outflow): {formatCompact(totalOutflow)}</span>
          <span className="text-red-400">Sell (Inflow): {formatCompact(totalInflow)}</span>
        </div>
        <div className="w-full h-3 bg-gray-800 rounded-full overflow-hidden flex">
          <div
            className="bg-green-500 h-full transition-all"
            style={{
              width: `${totalInflow + totalOutflow > 0 ? (totalOutflow / (totalInflow + totalOutflow)) * 100 : 50}%`,
            }}
          />
          <div className="bg-red-500 h-full flex-1" />
        </div>
        <div className="flex justify-between text-[10px] text-gray-600 mt-1">
          <span>{((totalOutflow / (totalInflow + totalOutflow || 1)) * 100).toFixed(1)}%</span>
          <span>{((totalInflow / (totalInflow + totalOutflow || 1)) * 100).toFixed(1)}%</span>
        </div>
      </div>

      {/* Per-exchange table */}
      <div className="grid grid-cols-4 gap-1 text-[10px] text-gray-500 uppercase tracking-wide mb-1 px-2">
        <span>Exchange</span>
        <span className="text-right">Buy</span>
        <span className="text-right">Sell</span>
        <span className="text-right">Net</span>
      </div>

      <div className="space-y-0.5 max-h-48 overflow-y-auto">
        {flows.map((flow) => (
          <div
            key={flow.exchange}
            className="grid grid-cols-4 gap-1 py-1.5 px-2 rounded text-xs hover:bg-gray-800/30"
          >
            <span className="text-gray-300 font-medium truncate">{flow.exchange}</span>
            <span className="text-green-400 font-mono text-right truncate">
              {formatCompact(flow.outflowUsd)}
            </span>
            <span className="text-red-400 font-mono text-right truncate">
              {formatCompact(flow.inflowUsd)}
            </span>
            <span
              className={cn(
                "font-mono font-semibold text-right truncate",
                flow.netflowUsd > 0 ? "text-red-400" : "text-green-400"
              )}
            >
              {formatCompact(Math.abs(flow.netflowUsd))}
            </span>
          </div>
        ))}
        {flows.length === 0 && (
          <p className="text-xs text-gray-600 text-center py-4">
            {loading ? "Loading netflow..." : "No data"}
          </p>
        )}
      </div>
    </Card>
  );
}
