"use client";

import { useAppStore } from "@/lib/stores/app-store";
import { formatPrice, formatPercent, cn } from "@/lib/utils/format";

const SYMBOLS = ["BTCUSDT", "INJUSDT", "DEXEUSDT"];

export function TickerBar() {
  const { tickers, selectedSymbol, setSelectedSymbol } = useAppStore();

  return (
    <div className="flex items-center gap-1 overflow-x-auto py-2 px-4 bg-gray-950 border-b border-gray-800 scrollbar-hide">
      {SYMBOLS.map((symbol) => {
        const ticker = tickers[symbol];
        const isSelected = selectedSymbol === symbol;
        const displaySymbol = symbol.replace("USDT", "");

        return (
          <button
            key={symbol}
            onClick={() => setSelectedSymbol(symbol)}
            className={cn(
              "flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs whitespace-nowrap transition-colors flex-shrink-0",
              isSelected
                ? "bg-blue-600/20 border border-blue-500/30"
                : "hover:bg-gray-800/50"
            )}
          >
            <span className="font-semibold text-gray-200">{displaySymbol}</span>
            {ticker ? (
              <>
                <span className="text-white font-mono">{formatPrice(ticker.price)}</span>
                <span
                  className={cn(
                    "font-mono",
                    ticker.changePercent24h >= 0 ? "text-green-400" : "text-red-400"
                  )}
                >
                  {formatPercent(ticker.changePercent24h)}
                </span>
              </>
            ) : (
              <span className="text-gray-600">--</span>
            )}
          </button>
        );
      })}
    </div>
  );
}
