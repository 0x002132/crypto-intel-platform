"use client";

import { useState, useEffect } from "react";
import { Card } from "@/components/common/Card";
import { formatCompact, timeAgo, truncateAddress, cn } from "@/lib/utils/format";
import type { WhaleTransaction } from "@/lib/types";

const TOKENS = ["ALL", "BTC", "INJ", "DEXE"] as const;

function getExplorerUrl(token: string, hash: string): string {
  if (token === "BTC") return `https://mempool.space/tx/${hash}`;
  if (token === "SOL") return `https://solscan.io/tx/${hash}`;
  if (token === "INJ") return `https://explorer.injective.network/transaction/${hash}`;
  if (token === "APT") return `https://explorer.aptoslabs.com/txn/${hash}`;
  if (token === "BNB") return `https://bscscan.com/tx/${hash}`;
  if (token === "DEXE") return `https://etherscan.io/tx/${hash}`;
  return `https://etherscan.io/tx/${hash}`;
}

function getAddressExplorerUrl(token: string, addr: string): string {
  if (token === "BTC") return `https://mempool.space/address/${addr}`;
  if (token === "SOL") return `https://solscan.io/account/${addr}`;
  if (token === "INJ") return `https://explorer.injective.network/account/${addr}`;
  if (token === "APT") return `https://explorer.aptoslabs.com/account/${addr}`;
  if (token === "BNB") return `https://bscscan.com/address/${addr}`;
  if (token === "DEXE") return `https://etherscan.io/address/${addr}`;
  return `https://etherscan.io/address/${addr}`;
}

const typeConfig = {
  exchange_deposit: { color: "text-red-400", bg: "bg-red-500/10", label: "→ Exchange (Sell Signal)", icon: "↗" },
  exchange_withdrawal: { color: "text-green-400", bg: "bg-green-500/10", label: "← Exchange (Hold Signal)", icon: "↙" },
  whale_transfer: { color: "text-yellow-400", bg: "bg-yellow-500/10", label: "Whale Transfer", icon: "↔" },
  unknown: { color: "text-gray-400", bg: "bg-gray-500/10", label: "Transfer", icon: "→" },
};

export function WhaleActivityWidget() {
  const [activeToken, setActiveToken] = useState<string>("ALL");
  const [whaleData, setWhaleData] = useState<WhaleTransaction[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchWhales() {
      setLoading(true);
      try {
        const res = await fetch("/api/onchain?type=whale");
        const json = await res.json();
        if (json.data) setWhaleData(json.data);
      } catch { /* silent */ }
      setLoading(false);
    }

    fetchWhales();
    const timer = setInterval(fetchWhales, 120000); // refresh tiap 2 menit (Ethplorer rate limit)
    return () => clearInterval(timer);
  }, []);

  const filtered = activeToken === "ALL"
    ? whaleData
    : whaleData.filter((tx) => tx.token === activeToken);

  // Stats per token
  const totalVolume = filtered.reduce((s, tx) => s + tx.usdValue, 0);
  const deposits = filtered.filter((tx) => tx.type === "exchange_deposit");
  const withdrawals = filtered.filter((tx) => tx.type === "exchange_withdrawal");
  const depositVol = deposits.reduce((s, tx) => s + tx.usdValue, 0);
  const withdrawalVol = withdrawals.reduce((s, tx) => s + tx.usdValue, 0);

  return (
    <Card
      title="Whale Activity"
      subtitle="Real-time on-chain whale transactions"
      headerAction={
        <div className="flex items-center gap-1">
          <span className={cn(
            "w-2 h-2 rounded-full",
            loading ? "bg-yellow-500 animate-pulse" : "bg-green-500"
          )} />
          <span className="text-[10px] text-gray-500">
            {loading ? "Syncing..." : "Live"}
          </span>
        </div>
      }
    >
      {/* Token tabs */}
      <div className="flex gap-1 mb-3 overflow-x-auto scrollbar-hide">
        {TOKENS.map((token) => {
          const count = token === "ALL"
            ? whaleData.length
            : whaleData.filter((tx) => tx.token === token).length;
          return (
            <button
              key={token}
              onClick={() => setActiveToken(token)}
              className={cn(
                "px-2.5 py-1 rounded text-xs whitespace-nowrap transition-colors flex-shrink-0",
                activeToken === token
                  ? "bg-blue-600/20 text-blue-400 border border-blue-500/30"
                  : "text-gray-500 hover:text-gray-300 hover:bg-gray-800/50"
              )}
            >
              {token}
              {count > 0 && (
                <span className="ml-1 text-[10px] text-gray-600">({count})</span>
              )}
            </button>
          );
        })}
      </div>

      {/* Summary stats */}
      {filtered.length > 0 && (
        <div className="grid grid-cols-3 gap-2 mb-3">
          <div className="bg-gray-800/40 rounded-lg p-2 text-center">
            <span className="text-[10px] text-gray-500 block">Volume</span>
            <span className="text-xs text-white font-mono font-semibold">{formatCompact(totalVolume)}</span>
          </div>
          <div className="bg-red-500/5 rounded-lg p-2 text-center">
            <span className="text-[10px] text-red-400 block">→ Exchange</span>
            <span className="text-xs text-red-400 font-mono font-semibold">{formatCompact(depositVol)}</span>
          </div>
          <div className="bg-green-500/5 rounded-lg p-2 text-center">
            <span className="text-[10px] text-green-400 block">← Exchange</span>
            <span className="text-xs text-green-400 font-mono font-semibold">{formatCompact(withdrawalVol)}</span>
          </div>
        </div>
      )}

      {/* Transaction list */}
      <div className="space-y-2 max-h-[500px] overflow-y-auto">
        {filtered.length === 0 && (
          <p className="text-xs text-gray-600 text-center py-6">
            {loading ? "Loading on-chain data..." : `No ${activeToken} whale transactions detected`}
          </p>
        )}
        {filtered.map((tx, i) => {
          const config = typeConfig[tx.type];
          const explorerUrl = getExplorerUrl(tx.token, tx.hash);
          return (
            <div
              key={`${tx.hash}-${i}`}
              className={cn("rounded-lg text-xs border border-gray-800/50", config.bg)}
            >
              {/* Header row */}
              <div className="flex items-center justify-between px-3 pt-2.5 pb-1">
                <div className="flex items-center gap-2">
                  <span className="text-sm">{config.icon}</span>
                  <span className={cn("font-semibold", config.color)}>
                    {tx.token}
                  </span>
                  <span className={cn("text-[10px]", config.color)}>
                    {config.label}
                  </span>
                </div>
                <span className="text-gray-500">{timeAgo(tx.timestamp)}</span>
              </div>

              {/* Amount */}
              <div className="px-3 pb-1">
                <span className="font-mono text-white text-sm font-bold">
                  {formatCompact(tx.usdValue)}
                </span>
                <span className="text-gray-400 ml-2 font-mono">
                  ({tx.amount.toLocaleString(undefined, { maximumFractionDigits: 4 })} {tx.token})
                </span>
              </div>

              {/* From → To */}
              <div className="px-3 pb-2 space-y-1">
                <div className="flex items-center gap-1.5">
                  <span className="text-gray-600 w-10">From</span>
                  <a
                    href={getAddressExplorerUrl(tx.token, tx.from)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-mono text-gray-400 hover:text-blue-400 transition-colors"
                  >
                    {tx.fromLabel ? (
                      <span className="text-orange-400">{tx.fromLabel}</span>
                    ) : (
                      truncateAddress(tx.from, 8)
                    )}
                  </a>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="text-gray-600 w-10">To</span>
                  <a
                    href={getAddressExplorerUrl(tx.token, tx.to)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-mono text-gray-400 hover:text-blue-400 transition-colors"
                  >
                    {tx.toLabel ? (
                      <span className="text-orange-400">{tx.toLabel}</span>
                    ) : (
                      truncateAddress(tx.to, 8)
                    )}
                  </a>
                </div>
              </div>

              {/* Tx hash link */}
              <div className="px-3 pb-2.5 border-t border-gray-800/30 pt-1.5">
                <a
                  href={explorerUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 text-[10px] text-gray-500 hover:text-blue-400 transition-colors"
                >
                  <span className="font-mono">{tx.hash.slice(0, 20)}...{tx.hash.slice(-8)}</span>
                  <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6M15 3h6v6M10 14L21 3" />
                  </svg>
                </a>
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
