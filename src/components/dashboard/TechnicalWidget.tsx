"use client";

import { useState, useEffect } from "react";
import { Card } from "@/components/common/Card";
import { cn } from "@/lib/utils/format";
import type { TechnicalIndicators, PatternDetection, Divergence, Timeframe } from "@/lib/types";
import { useAppStore } from "@/lib/stores/app-store";

export function TechnicalWidget() {
  const { selectedSymbol } = useAppStore();
  const [timeframe, setTimeframe] = useState<Timeframe>("4h");
  const [indicators, setIndicators] = useState<TechnicalIndicators | null>(null);
  const [patterns, setPatterns] = useState<PatternDetection[]>([]);
  const [divergences, setDivergences] = useState<Divergence[]>([]);
  const [multiTF, setMultiTF] = useState<TechnicalIndicators[]>([]);
  const [tab, setTab] = useState<"indicators" | "patterns" | "multi-tf">("indicators");

  useEffect(() => {
    async function fetchData() {
      try {
        const [indRes, patRes, divRes, mtfRes] = await Promise.all([
          fetch(`/api/technical?type=indicators&symbol=${selectedSymbol}&timeframe=${timeframe}`),
          fetch(`/api/technical?type=patterns&symbol=${selectedSymbol}&timeframe=${timeframe}`),
          fetch(`/api/technical?type=divergences&symbol=${selectedSymbol}&timeframe=${timeframe}`),
          fetch(`/api/technical?type=multi-tf&symbol=${selectedSymbol}`),
        ]);
        const ind = await indRes.json();
        const pat = await patRes.json();
        const div = await divRes.json();
        const mtf = await mtfRes.json();
        if (ind.data) setIndicators(ind.data);
        if (pat.data) setPatterns(pat.data);
        if (div.data) setDivergences(div.data);
        if (mtf.data) setMultiTF(mtf.data);
      } catch {
        // silent
      }
    }
    fetchData();
  }, [selectedSymbol, timeframe]);

  function getRSIColor(rsi: number): string {
    if (rsi >= 70) return "text-red-400";
    if (rsi <= 30) return "text-green-400";
    return "text-yellow-400";
  }

  return (
    <Card
      title={`Technical Analysis — ${selectedSymbol.replace("USDT", "")}`}
      headerAction={
        <div className="flex gap-1">
          {(["indicators", "patterns", "multi-tf"] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={cn(
                "px-2 py-1 rounded text-[10px] transition-colors capitalize",
                tab === t ? "bg-blue-600/20 text-blue-400" : "text-gray-500"
              )}
            >
              {t.replace("-", " ")}
            </button>
          ))}
        </div>
      }
    >
      {/* Timeframe selector */}
      <div className="flex gap-1 mb-3">
        {(["15m", "1h", "4h", "1d", "1w"] as Timeframe[]).map((tf) => (
          <button
            key={tf}
            onClick={() => setTimeframe(tf)}
            className={cn(
              "px-2 py-1 rounded text-xs",
              timeframe === tf ? "bg-purple-600/20 text-purple-400" : "text-gray-500 hover:text-gray-300"
            )}
          >
            {tf}
          </button>
        ))}
      </div>

      {tab === "indicators" && indicators && (
        <div className="space-y-3">
          {/* RSI */}
          <div className="flex items-center justify-between text-xs">
            <span className="text-gray-400">RSI (14)</span>
            <div className="flex items-center gap-2">
              <div className="w-24 h-1.5 bg-gray-800 rounded-full overflow-hidden">
                <div
                  className={cn(
                    "h-full rounded-full transition-all",
                    indicators.rsi >= 70 ? "bg-red-500" : indicators.rsi <= 30 ? "bg-green-500" : "bg-yellow-500"
                  )}
                  style={{ width: `${indicators.rsi}%` }}
                />
              </div>
              <span className={cn("font-mono w-10 text-right", getRSIColor(indicators.rsi ?? 50))}>
                {(indicators.rsi ?? 50).toFixed(1)}
              </span>
            </div>
          </div>

          {/* MACD */}
          {indicators.macd && (
            <div className="flex items-center justify-between text-xs">
              <span className="text-gray-400">MACD</span>
              <span className={cn("font-mono", (indicators.macd.histogram ?? 0) > 0 ? "text-green-400" : "text-red-400")}>
                {(indicators.macd.histogram ?? 0) > 0 ? "Bullish" : "Bearish"} ({(indicators.macd.histogram ?? 0).toFixed(2)})
              </span>
            </div>
          )}

          {/* EMAs */}
          {indicators.ema && (
            <div className="text-xs space-y-1">
              <span className="text-gray-500 text-[10px] uppercase">Moving Averages</span>
              {Object.entries(indicators.ema).map(([key, value]) => (
                <div key={key} className="flex justify-between">
                  <span className="text-gray-400">{key.toUpperCase()}</span>
                  <span className="text-gray-300 font-mono">${(value ?? 0).toFixed(2)}</span>
                </div>
              ))}
            </div>
          )}

          {/* Bollinger Bands */}
          {indicators.bollingerBands && (
            <div className="text-xs space-y-1">
              <span className="text-gray-500 text-[10px] uppercase">Bollinger Bands</span>
              <div className="flex justify-between"><span className="text-gray-400">Upper</span><span className="text-red-400 font-mono">${(indicators.bollingerBands.upper ?? 0).toFixed(2)}</span></div>
              <div className="flex justify-between"><span className="text-gray-400">Middle</span><span className="text-gray-300 font-mono">${(indicators.bollingerBands.middle ?? 0).toFixed(2)}</span></div>
              <div className="flex justify-between"><span className="text-gray-400">Lower</span><span className="text-green-400 font-mono">${(indicators.bollingerBands.lower ?? 0).toFixed(2)}</span></div>
            </div>
          )}

          {/* ATR */}
          <div className="flex items-center justify-between text-xs">
            <span className="text-gray-400">ATR (14)</span>
            <span className="text-gray-300 font-mono">${(indicators.atr ?? 0).toFixed(2)}</span>
          </div>
        </div>
      )}

      {tab === "patterns" && (
        <div className="space-y-2">
          {patterns.length === 0 && divergences.length === 0 && (
            <p className="text-xs text-gray-600 text-center py-4">No patterns detected</p>
          )}
          {patterns.map((p, i) => (
            <div key={i} className={cn("p-2 rounded text-xs", p.type === "bullish" ? "bg-green-500/10" : "bg-red-500/10")}>
              <div className="flex justify-between">
                <span className={cn("font-semibold", p.type === "bullish" ? "text-green-400" : "text-red-400")}>
                  {p.pattern}
                </span>
                <span className="text-gray-500">{(p.confidence * 100).toFixed(0)}% conf.</span>
              </div>
              {p.priceTarget && (
                <span className="text-gray-400">Target: ${p.priceTarget.toFixed(2)}</span>
              )}
            </div>
          ))}
          {divergences.map((d, i) => (
            <div key={`div-${i}`} className={cn("p-2 rounded text-xs", d.type.includes("bullish") ? "bg-green-500/10" : "bg-red-500/10")}>
              <span className={cn("font-semibold", d.type.includes("bullish") ? "text-green-400" : "text-red-400")}>
                {d.type.replace("_", " ").toUpperCase()} {d.indicator} Divergence
              </span>
              <span className="text-gray-500 ml-2">{(d.confidence * 100).toFixed(0)}%</span>
            </div>
          ))}
        </div>
      )}

      {tab === "multi-tf" && (
        <div className="space-y-1">
          <div className="grid grid-cols-6 gap-1 text-[10px] text-gray-500 mb-1 px-2">
            <span>TF</span><span>RSI</span><span>MACD</span><span>EMA20</span><span>EMA50</span><span>Signal</span>
          </div>
          {multiTF.map((tf) => {
            const hist = tf.macd?.histogram ?? 0;
            const rsi = tf.rsi ?? 50;
            const bullish = rsi < 70 && hist > 0;
            const bearish = rsi > 30 && hist < 0;
            return (
              <div key={tf.timeframe} className="grid grid-cols-6 gap-1 text-xs px-2 py-1 rounded hover:bg-gray-800/30">
                <span className="text-gray-300 font-semibold">{tf.timeframe}</span>
                <span className={getRSIColor(rsi)}>{rsi.toFixed(0)}</span>
                <span className={hist > 0 ? "text-green-400" : "text-red-400"}>
                  {hist > 0 ? "+" : "-"}
                </span>
                <span className="text-gray-400 font-mono">{(tf.ema?.ema20 ?? 0).toFixed(0)}</span>
                <span className="text-gray-400 font-mono">{(tf.ema?.ema50 ?? 0).toFixed(0)}</span>
                <span className={cn("font-semibold", bullish ? "text-green-400" : bearish ? "text-red-400" : "text-yellow-400")}>
                  {bullish ? "BUY" : bearish ? "SELL" : "HOLD"}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </Card>
  );
}
