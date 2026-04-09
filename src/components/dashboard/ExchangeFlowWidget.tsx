"use client";

import { useAppStore } from "@/lib/stores/app-store";
import { Card } from "@/components/common/Card";
import { formatCompact, cn } from "@/lib/utils/format";

export function ExchangeFlowWidget() {
  const { exchangeFlows } = useAppStore();

  const totalInflow = exchangeFlows.reduce((s, f) => s + f.inflowUsd, 0);
  const totalOutflow = exchangeFlows.reduce((s, f) => s + f.outflowUsd, 0);
  const netflow = totalInflow - totalOutflow;

  return (
    <Card
      title="Exchange Netflow"
      subtitle={`Net: ${formatCompact(netflow)} ${netflow > 0 ? "(Bearish)" : "(Bullish)"}`}
    >
      {/* Net flow bar */}
      <div className="mb-3">
        <div className="flex justify-between text-xs mb-1">
          <span className="text-red-400">Inflow: {formatCompact(totalInflow)}</span>
          <span className="text-green-400">Outflow: {formatCompact(totalOutflow)}</span>
        </div>
        <div className="w-full h-2 bg-gray-800 rounded-full overflow-hidden flex">
          <div
            className="bg-red-500 h-full transition-all"
            style={{
              width: `${totalInflow + totalOutflow > 0 ? (totalInflow / (totalInflow + totalOutflow)) * 100 : 50}%`,
            }}
          />
          <div className="bg-green-500 h-full flex-1" />
        </div>
      </div>

      {/* Table header */}
      <div className="grid grid-cols-4 gap-1 text-[10px] text-gray-500 uppercase tracking-wide mb-1 px-2">
        <span>Exchange</span>
        <span className="text-right">Inflow</span>
        <span className="text-right">Outflow</span>
        <span className="text-right">Net</span>
      </div>

      {/* Per exchange rows */}
      <div className="space-y-0.5">
        {exchangeFlows.map((flow) => (
          <div
            key={flow.exchange}
            className="grid grid-cols-4 gap-1 py-1.5 px-2 rounded text-xs hover:bg-gray-800/30"
          >
            <span className="text-gray-300 font-medium truncate">{flow.exchange}</span>
            <span className="text-red-400 font-mono text-right truncate">
              {formatCompact(flow.inflowUsd)}
            </span>
            <span className="text-green-400 font-mono text-right truncate">
              {formatCompact(flow.outflowUsd)}
            </span>
            <span
              className={cn(
                "font-mono font-semibold text-right truncate",
                flow.netflowUsd > 0 ? "text-red-400" : "text-green-400"
              )}
            >
              {formatCompact(flow.netflowUsd)}
            </span>
          </div>
        ))}
      </div>
    </Card>
  );
}
