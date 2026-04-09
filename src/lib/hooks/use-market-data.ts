"use client";

import { useEffect } from "react";
import { useAppStore } from "@/lib/stores/app-store";
import type { Ticker } from "@/lib/types";

const WATCHLIST = ["BTCUSDT", "INJUSDT", "DEXEUSDT"];

export function useMarketData() {
  const updateTicker = useAppStore((s) => s.updateTicker);

  useEffect(() => {
    let active = true;

    async function fetchTickers() {
      if (!active) return;
      try {
        const res = await fetch(
          `/api/price?type=tickers&symbols=${WATCHLIST.join(",")}`
        );
        const json = await res.json();
        if (json.data && active) {
          (json.data as Ticker[]).forEach((t) => updateTicker(t));
        }
      } catch (err) {
        console.error("[Tickers] fetch error:", err);
      }
    }

    fetchTickers();
    const timer = setInterval(fetchTickers, 2000); // 2s - only 3 tokens

    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [updateTicker]);
}

export function usePollingData(interval: number = 30000) {
  const setFundingRates = useAppStore((s) => s.setFundingRates);
  const setFearGreedIndex = useAppStore((s) => s.setFearGreedIndex);
  const setNews = useAppStore((s) => s.setNews);
  const setDominance = useAppStore((s) => s.setDominance);
  const setExchangeFlows = useAppStore((s) => s.setExchangeFlows);

  useEffect(() => {
    let active = true;

    async function fetchAll() {
      if (!active) return;

      // Fetch ALL in parallel for speed
      const [frRes, fgiRes, newsRes, domRes, flowRes] = await Promise.allSettled([
        fetch("/api/price?type=funding").then((r) => r.json()),
        fetch("/api/sentiment?type=fear-greed").then((r) => r.json()),
        fetch("/api/sentiment?type=news").then((r) => r.json()),
        fetch("/api/macro?type=dominance").then((r) => r.json()),
        fetch("/api/onchain?type=exchange-flow").then((r) => r.json()),
      ]);

      if (!active) return;

      if (frRes.status === "fulfilled" && frRes.value.data)
        setFundingRates(frRes.value.data);
      if (fgiRes.status === "fulfilled" && fgiRes.value.data)
        setFearGreedIndex(fgiRes.value.data);
      if (newsRes.status === "fulfilled" && newsRes.value.data)
        setNews(newsRes.value.data);
      if (domRes.status === "fulfilled" && domRes.value.data)
        setDominance(domRes.value.data);
      if (flowRes.status === "fulfilled" && flowRes.value.data)
        setExchangeFlows(flowRes.value.data);
    }

    fetchAll();
    const timer = setInterval(fetchAll, interval);

    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [interval, setFundingRates, setFearGreedIndex, setNews, setDominance, setExchangeFlows]);
}
