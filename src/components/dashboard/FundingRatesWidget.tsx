"use client";

import { useAppStore } from "@/lib/stores/app-store";
import { Card } from "@/components/common/Card";
import { cn } from "@/lib/utils/format";

export function FundingRatesWidget() {
  const { fundingRates } = useAppStore();
  const sorted = [...fundingRates]
    .sort((a, b) => Math.abs(b.rate) - Math.abs(a.rate))
    .slice(0, 10);

  return (
    <Card title="Funding Rates" subtitle="Perpetual futures">
      <div className="space-y-1.5">
        {sorted.length === 0 && (
          <p className="text-xs text-gray-600 text-center py-4">Loading funding rates...</p>
        )}
        {sorted.map((fr) => {
          const ratePercent = fr.rate * 100;
          const isExtreme = Math.abs(ratePercent) > 0.05;
          return (
            <div
              key={fr.symbol}
              className={cn(
                "flex items-center justify-between py-1.5 px-2 rounded text-xs",
                isExtreme && ratePercent > 0 ? "bg-red-500/10" : "",
                isExtreme && ratePercent < 0 ? "bg-green-500/10" : ""
              )}
            >
              <span className="text-gray-300 font-medium">
                {fr.symbol.replace("USDT", "")}
              </span>
              <div className="flex items-center gap-3">
                <span
                  className={cn(
                    "font-mono",
                    ratePercent > 0 ? "text-red-400" : "text-green-400"
                  )}
                >
                  {ratePercent > 0 ? "+" : ""}
                  {ratePercent.toFixed(4)}%
                </span>
                <span className="text-gray-500 w-16 text-right">
                  {fr.annualized.toFixed(1)}% APR
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
