"use client";

import { useState, useEffect } from "react";
import { Card } from "@/components/common/Card";
import { cn } from "@/lib/utils/format";
import type { MacroIndicator, CorrelationPair } from "@/lib/types";

export function MacroWidget() {
  const [macroData, setMacroData] = useState<MacroIndicator[]>([]);
  const [correlations, setCorrelations] = useState<CorrelationPair[]>([]);
  const [tab, setTab] = useState<"macro" | "correlations" | "fomc">("macro");
  const [fomcDates, setFomcDates] = useState<{ date: string; probability: string }[]>([]);

  useEffect(() => {
    async function fetchData() {
      try {
        const [macroRes, corrRes, fomcRes] = await Promise.all([
          fetch("/api/macro?type=macro"),
          fetch("/api/macro?type=correlations"),
          fetch("/api/macro?type=fomc"),
        ]);
        const macro = await macroRes.json();
        const corr = await corrRes.json();
        const fomc = await fomcRes.json();
        if (macro.data) setMacroData(macro.data);
        if (corr.data) setCorrelations(corr.data);
        if (fomc.data) setFomcDates(fomc.data);
      } catch {
        // silent
      }
    }
    fetchData();
  }, []);

  const signalConfig = {
    bullish: { color: "text-green-400", bg: "bg-green-500/10" },
    bearish: { color: "text-red-400", bg: "bg-red-500/10" },
    neutral: { color: "text-yellow-400", bg: "bg-yellow-500/10" },
  };

  return (
    <Card title="Macro & Cycle">
      {/* Tabs */}
      <div className="flex gap-1 mb-3">
        {(["macro", "correlations", "fomc"] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={cn(
              "px-3 py-1 rounded text-xs transition-colors capitalize",
              tab === t ? "bg-blue-600/20 text-blue-400" : "text-gray-500 hover:text-gray-300"
            )}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === "macro" && (
        <div className="space-y-1.5">
          {macroData.map((ind) => {
            const config = signalConfig[ind.signal];
            return (
              <div key={ind.name} className={cn("p-2 rounded text-xs", config.bg)}>
                <div className="flex items-center justify-between">
                  <span className="text-gray-300 font-medium">{ind.name}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-white font-mono">{ind.value}</span>
                    <span className={cn("uppercase text-[10px] font-semibold", config.color)}>
                      {ind.signal}
                    </span>
                  </div>
                </div>
                <p className="text-gray-500 mt-0.5">{ind.description}</p>
              </div>
            );
          })}
        </div>
      )}

      {tab === "correlations" && (
        <div className="space-y-1.5">
          {correlations.map((c) => (
            <div key={`${c.asset1}-${c.asset2}`} className="flex items-center justify-between py-1.5 px-2 text-xs">
              <span className="text-gray-300">{c.asset1} / {c.asset2}</span>
              <div className="flex items-center gap-3">
                <div className="text-center">
                  <span className="block text-gray-500 text-[10px]">30d</span>
                  <span className={cn("font-mono", c.correlation30d > 0 ? "text-green-400" : "text-red-400")}>
                    {c.correlation30d.toFixed(2)}
                  </span>
                </div>
                <div className="text-center">
                  <span className="block text-gray-500 text-[10px]">90d</span>
                  <span className={cn("font-mono", c.correlation90d > 0 ? "text-green-400" : "text-red-400")}>
                    {c.correlation90d.toFixed(2)}
                  </span>
                </div>
                <div className="text-center">
                  <span className="block text-gray-500 text-[10px]">1y</span>
                  <span className={cn("font-mono", c.correlation1y > 0 ? "text-green-400" : "text-red-400")}>
                    {c.correlation1y.toFixed(2)}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === "fomc" && (
        <div className="space-y-1.5">
          {fomcDates.map((f) => (
            <div key={f.date} className="flex items-center justify-between py-1.5 px-2 text-xs bg-gray-800/30 rounded">
              <span className="text-gray-300 font-mono">{f.date}</span>
              <span className="text-gray-400">{f.probability}</span>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}
