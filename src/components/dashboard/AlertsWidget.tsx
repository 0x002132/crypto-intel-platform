"use client";

import { useState } from "react";
import { useAppStore } from "@/lib/stores/app-store";
import { Card } from "@/components/common/Card";
import { timeAgo, cn } from "@/lib/utils/format";

export function AlertsWidget() {
  const { alertEvents, markAlertRead } = useAppStore();
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [form, setForm] = useState({
    type: "price",
    symbol: "BTCUSDT",
    price: "",
    direction: "above",
  });

  const unread = alertEvents.filter((e) => !e.read);
  const recent = alertEvents.slice(0, 20);

  async function createAlert() {
    try {
      await fetch("/api/alerts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: form.type,
          params: {
            symbol: form.symbol,
            price: parseFloat(form.price),
            direction: form.direction,
          },
        }),
      });
      setShowCreateForm(false);
    } catch {
      // silent
    }
  }

  const severityConfig = {
    info: { color: "text-blue-400", bg: "bg-blue-500/10", icon: "i" },
    warning: { color: "text-yellow-400", bg: "bg-yellow-500/10", icon: "!" },
    critical: { color: "text-red-400", bg: "bg-red-500/10", icon: "!!" },
  };

  return (
    <Card
      title="Alerts"
      subtitle={unread.length > 0 ? `${unread.length} unread` : undefined}
      headerAction={
        <button
          onClick={() => setShowCreateForm(!showCreateForm)}
          className="px-2 py-1 bg-blue-600/20 text-blue-400 text-xs rounded hover:bg-blue-600/30"
        >
          {showCreateForm ? "Cancel" : "+ New"}
        </button>
      }
    >
      {showCreateForm && (
        <div className="mb-3 p-3 bg-gray-800/50 rounded-lg space-y-2">
          <select
            value={form.type}
            onChange={(e) => setForm({ ...form, type: e.target.value })}
            className="w-full bg-gray-800 border border-gray-700 rounded px-2 py-1.5 text-xs text-white"
          >
            <option value="price">Price Alert</option>
            <option value="volume">Volume Spike</option>
            <option value="funding">Funding Rate</option>
            <option value="whale">Whale Transfer</option>
          </select>
          {form.type === "price" && (
            <div className="grid grid-cols-3 gap-2">
              <select value={form.symbol} onChange={(e) => setForm({ ...form, symbol: e.target.value })} className="bg-gray-800 border border-gray-700 rounded px-2 py-1.5 text-xs text-white">
                {["BTCUSDT", "ETHUSDT", "SOLUSDT", "INJUSDT"].map((s) => (
                  <option key={s} value={s}>{s.replace("USDT", "")}</option>
                ))}
              </select>
              <select value={form.direction} onChange={(e) => setForm({ ...form, direction: e.target.value })} className="bg-gray-800 border border-gray-700 rounded px-2 py-1.5 text-xs text-white">
                <option value="above">Above</option>
                <option value="below">Below</option>
              </select>
              <input type="number" placeholder="Price" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} className="bg-gray-800 border border-gray-700 rounded px-2 py-1.5 text-xs text-white placeholder-gray-500" />
            </div>
          )}
          <button onClick={createAlert} className="w-full py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs rounded transition-colors">
            Create Alert
          </button>
        </div>
      )}

      <div className="space-y-1.5 max-h-72 overflow-y-auto">
        {recent.length === 0 && (
          <p className="text-xs text-gray-600 text-center py-4">No alerts triggered</p>
        )}
        {recent.map((event) => {
          const config = severityConfig[event.severity];
          return (
            <div
              key={event.id}
              onClick={() => markAlertRead(event.id)}
              className={cn(
                "p-2.5 rounded-lg text-xs cursor-pointer transition-colors",
                config.bg,
                event.read ? "opacity-60" : ""
              )}
            >
              <div className="flex items-center justify-between mb-0.5">
                <div className="flex items-center gap-1.5">
                  {!event.read && (
                    <span className="w-1.5 h-1.5 bg-blue-500 rounded-full" />
                  )}
                  <span className={cn("font-semibold", config.color)}>
                    {event.title}
                  </span>
                </div>
                <span className="text-gray-600">{timeAgo(event.timestamp)}</span>
              </div>
              <p className="text-gray-400">{event.message}</p>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
