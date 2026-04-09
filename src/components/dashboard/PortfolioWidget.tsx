"use client";

import { useState } from "react";
import { useAppStore } from "@/lib/stores/app-store";
import { Card } from "@/components/common/Card";
import { formatPrice, formatCompact, formatPercent, cn } from "@/lib/utils/format";
import { calculatePnL, calculateRiskReward, generatePositionId } from "@/lib/services/portfolio-service";
import type { Position } from "@/lib/types";

export function PortfolioWidget() {
  const { positions, addPosition, removePosition, tickers } = useAppStore();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    symbol: "BTCUSDT",
    side: "long" as "long" | "short",
    entryPrice: "",
    quantity: "",
    leverage: "1",
    stopLoss: "",
    takeProfit: "",
  });

  // Update positions with current prices
  const updatedPositions = positions.map((p) => {
    const ticker = tickers[p.symbol];
    return calculatePnL({
      ...p,
      currentPrice: ticker?.price || p.currentPrice,
    });
  });

  const totalPnl = updatedPositions.reduce((s, p) => s + p.pnl, 0);
  const totalValue = updatedPositions.reduce(
    (s, p) => s + p.currentPrice * p.quantity,
    0
  );

  function handleAddPosition() {
    const newPos: Position = {
      id: generatePositionId(),
      symbol: form.symbol,
      side: form.side,
      entryPrice: parseFloat(form.entryPrice),
      currentPrice: tickers[form.symbol]?.price || parseFloat(form.entryPrice),
      quantity: parseFloat(form.quantity),
      leverage: parseInt(form.leverage),
      stopLoss: form.stopLoss ? parseFloat(form.stopLoss) : undefined,
      takeProfit: form.takeProfit ? parseFloat(form.takeProfit) : undefined,
      pnl: 0,
      pnlPercent: 0,
      openedAt: Date.now(),
    };
    addPosition(newPos);
    setShowForm(false);
    setForm({ symbol: "BTCUSDT", side: "long", entryPrice: "", quantity: "", leverage: "1", stopLoss: "", takeProfit: "" });
  }

  return (
    <Card
      title="Portfolio Tracker"
      subtitle={totalPnl !== 0 ? `Total PnL: ${formatCompact(totalPnl)}` : undefined}
      headerAction={
        <button
          onClick={() => setShowForm(!showForm)}
          className="px-2 py-1 bg-blue-600/20 text-blue-400 text-xs rounded hover:bg-blue-600/30"
        >
          {showForm ? "Cancel" : "+ Add"}
        </button>
      }
    >
      {/* Add Position Form */}
      {showForm && (
        <div className="mb-3 p-3 bg-gray-800/50 rounded-lg space-y-2">
          <div className="grid grid-cols-2 gap-2">
            <select
              value={form.symbol}
              onChange={(e) => setForm({ ...form, symbol: e.target.value })}
              className="bg-gray-800 border border-gray-700 rounded px-2 py-1.5 text-xs text-white"
            >
              {["BTCUSDT", "ETHUSDT", "SOLUSDT", "INJUSDT", "BNBUSDT", "ARBUSDT"].map((s) => (
                <option key={s} value={s}>{s.replace("USDT", "")}</option>
              ))}
            </select>
            <select
              value={form.side}
              onChange={(e) => setForm({ ...form, side: e.target.value as "long" | "short" })}
              className="bg-gray-800 border border-gray-700 rounded px-2 py-1.5 text-xs text-white"
            >
              <option value="long">Long</option>
              <option value="short">Short</option>
            </select>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <input type="number" placeholder="Entry Price" value={form.entryPrice} onChange={(e) => setForm({ ...form, entryPrice: e.target.value })} className="bg-gray-800 border border-gray-700 rounded px-2 py-1.5 text-xs text-white placeholder-gray-500" />
            <input type="number" placeholder="Quantity" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} className="bg-gray-800 border border-gray-700 rounded px-2 py-1.5 text-xs text-white placeholder-gray-500" />
            <input type="number" placeholder="Leverage" value={form.leverage} onChange={(e) => setForm({ ...form, leverage: e.target.value })} className="bg-gray-800 border border-gray-700 rounded px-2 py-1.5 text-xs text-white placeholder-gray-500" />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <input type="number" placeholder="Stop Loss" value={form.stopLoss} onChange={(e) => setForm({ ...form, stopLoss: e.target.value })} className="bg-gray-800 border border-gray-700 rounded px-2 py-1.5 text-xs text-white placeholder-gray-500" />
            <input type="number" placeholder="Take Profit" value={form.takeProfit} onChange={(e) => setForm({ ...form, takeProfit: e.target.value })} className="bg-gray-800 border border-gray-700 rounded px-2 py-1.5 text-xs text-white placeholder-gray-500" />
          </div>
          {form.stopLoss && form.takeProfit && form.entryPrice && (
            <div className="text-[10px] text-gray-400">
              R:R = {calculateRiskReward(
                parseFloat(form.entryPrice),
                parseFloat(form.stopLoss),
                parseFloat(form.takeProfit),
                form.side
              ).riskReward.toFixed(2)}
            </div>
          )}
          <button onClick={handleAddPosition} disabled={!form.entryPrice || !form.quantity} className="w-full py-1.5 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-700 text-white text-xs rounded transition-colors">
            Add Position
          </button>
        </div>
      )}

      {/* Positions List */}
      <div className="space-y-2">
        {updatedPositions.length === 0 && !showForm && (
          <p className="text-xs text-gray-600 text-center py-4">No positions tracked</p>
        )}
        {updatedPositions.map((pos) => (
          <div key={pos.id} className="p-2.5 bg-gray-800/30 rounded-lg text-xs">
            <div className="flex items-center justify-between mb-1">
              <div className="flex items-center gap-2">
                <span className="text-gray-200 font-semibold">
                  {pos.symbol.replace("USDT", "")}
                </span>
                <span className={cn(
                  "text-[10px] uppercase font-semibold px-1.5 py-0.5 rounded",
                  pos.side === "long" ? "bg-green-500/20 text-green-400" : "bg-red-500/20 text-red-400"
                )}>
                  {pos.side} {pos.leverage > 1 ? `${pos.leverage}x` : ""}
                </span>
              </div>
              <button onClick={() => removePosition(pos.id)} className="text-gray-600 hover:text-red-400 text-[10px]">
                Close
              </button>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div>
                <span className="text-gray-500 block">Entry</span>
                <span className="text-gray-300 font-mono">{formatPrice(pos.entryPrice)}</span>
              </div>
              <div>
                <span className="text-gray-500 block">Current</span>
                <span className="text-gray-300 font-mono">{formatPrice(pos.currentPrice)}</span>
              </div>
              <div>
                <span className="text-gray-500 block">PnL</span>
                <span className={cn("font-mono font-semibold", pos.pnl >= 0 ? "text-green-400" : "text-red-400")}>
                  {formatCompact(pos.pnl)} ({formatPercent(pos.pnlPercent)})
                </span>
              </div>
            </div>
            {pos.riskReward && (
              <div className="mt-1 text-[10px] text-gray-500">
                R:R {pos.riskReward.toFixed(2)} | SL: {formatPrice(pos.stopLoss!)} | TP: {formatPrice(pos.takeProfit!)}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Portfolio Summary */}
      {updatedPositions.length > 0 && (
        <div className="mt-3 pt-3 border-t border-gray-800 flex justify-between text-xs">
          <span className="text-gray-500">Total Value: {formatCompact(totalValue)}</span>
          <span className={cn("font-semibold", totalPnl >= 0 ? "text-green-400" : "text-red-400")}>
            PnL: {formatCompact(totalPnl)}
          </span>
        </div>
      )}
    </Card>
  );
}
