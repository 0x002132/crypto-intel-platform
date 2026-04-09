"use client";

import { useState, useEffect } from "react";
import { Card } from "@/components/common/Card";
import { timeAgo, cn } from "@/lib/utils/format";
import type { NewsItem } from "@/lib/types";

const sentimentConfig = {
  bullish: { color: "text-green-400", bg: "bg-green-500/10", badge: "Bullish" },
  bearish: { color: "text-red-400", bg: "bg-red-500/10", badge: "Bearish" },
  neutral: { color: "text-gray-400", bg: "bg-gray-500/10", badge: "Neutral" },
};

const TOKEN_FILTERS = ["ALL", "BTC", "INJ", "DEXE"] as const;

export function NewsWidget() {
  const [news, setNews] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>("ALL");
  const [lastUpdate, setLastUpdate] = useState(0);

  useEffect(() => {
    let active = true;

    async function fetchNews() {
      try {
        const res = await fetch("/api/sentiment?type=news");
        const json = await res.json();
        if (json.data && active) {
          setNews(json.data);
          setLastUpdate(Date.now());
          setLoading(false);
        }
      } catch { /* silent */ }
    }

    fetchNews();
    const timer = setInterval(fetchNews, 30000); // 30s refresh

    return () => {
      active = false;
      clearInterval(timer);
    };
  }, []);

  const filtered = filter === "ALL"
    ? news
    : news.filter((n) => n.relevantTokens.includes(filter));

  const recent = filtered.slice(0, 15);

  return (
    <Card
      title="Crypto News"
      subtitle="Real-time from multiple sources"
      headerAction={
        <div className="flex items-center gap-1">
          <span className={cn(
            "w-2 h-2 rounded-full",
            loading ? "bg-yellow-500 animate-pulse" : "bg-green-500"
          )} />
          <span className="text-[10px] text-gray-500">
            {loading ? "Loading..." : lastUpdate ? timeAgo(lastUpdate) : "Live"}
          </span>
        </div>
      }
    >
      {/* Token filter */}
      <div className="flex gap-1 mb-3">
        {TOKEN_FILTERS.map((t) => {
          const count = t === "ALL" ? news.length : news.filter((n) => n.relevantTokens.includes(t)).length;
          return (
            <button
              key={t}
              onClick={() => setFilter(t)}
              className={cn(
                "px-2 py-0.5 rounded text-[10px] transition-colors",
                filter === t
                  ? "bg-blue-600/20 text-blue-400 border border-blue-500/30"
                  : "text-gray-500 hover:text-gray-300 hover:bg-gray-800/50"
              )}
            >
              {t} {count > 0 && <span className="text-gray-600">({count})</span>}
            </button>
          );
        })}
      </div>

      <div className="space-y-2 max-h-[400px] overflow-y-auto">
        {recent.length === 0 && (
          <p className="text-xs text-gray-600 text-center py-4">
            {loading ? "Loading news..." : `No ${filter} news found`}
          </p>
        )}
        {recent.map((item) => {
          const config = sentimentConfig[item.sentiment];
          return (
            <a
              key={item.id}
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="block p-2.5 rounded-lg hover:bg-gray-800/50 transition-colors"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1">
                  <p className="text-xs text-gray-200 font-medium leading-relaxed line-clamp-2">
                    {item.title}
                  </p>
                  <div className="flex items-center gap-2 mt-1.5">
                    <span className="text-[10px] text-gray-500">{item.source}</span>
                    <span className="text-[10px] text-gray-600">{timeAgo(item.publishedAt)}</span>
                    {item.relevantTokens.length > 0 && (
                      <div className="flex gap-1">
                        {item.relevantTokens.slice(0, 3).map((token) => (
                          <span
                            key={token}
                            className="text-[10px] bg-blue-500/20 text-blue-400 px-1.5 py-0.5 rounded"
                          >
                            {token}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
                <span
                  className={cn(
                    "text-[10px] px-2 py-0.5 rounded-full flex-shrink-0",
                    config.bg,
                    config.color
                  )}
                >
                  {config.badge}
                </span>
              </div>
            </a>
          );
        })}
      </div>
    </Card>
  );
}
