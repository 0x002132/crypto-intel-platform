"use client";

import { Sidebar } from "@/components/common/Sidebar";
import { TickerBar } from "@/components/dashboard/TickerBar";
import { PriceOverview } from "@/components/dashboard/PriceOverview";
import { FundingRatesWidget } from "@/components/dashboard/FundingRatesWidget";
import { WhaleActivityWidget } from "@/components/dashboard/WhaleActivityWidget";
import { LiquidationWidget } from "@/components/dashboard/LiquidationWidget";
import { NewsWidget } from "@/components/dashboard/NewsWidget";
import { ExchangeFlowWidget } from "@/components/dashboard/ExchangeFlowWidget";
import { MacroWidget } from "@/components/dashboard/MacroWidget";
import { AIBriefWidget } from "@/components/dashboard/AIBriefWidget";
import { PortfolioWidget } from "@/components/dashboard/PortfolioWidget";
import { TechnicalWidget } from "@/components/dashboard/TechnicalWidget";
import { AlertsWidget } from "@/components/dashboard/AlertsWidget";
import { TokenDashboard } from "@/components/dashboard/TokenDashboard";
import { useMarketData, usePollingData } from "@/lib/hooks/use-market-data";
import { useAppStore } from "@/lib/stores/app-store";
import { useState, useEffect } from "react";

function DashboardView() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 xl:grid-cols-4 gap-4">
      {/* Column 1 — Price & Flow */}
      <div className="space-y-4">
        <PriceOverview />
        <FundingRatesWidget />
        <ExchangeFlowWidget />
      </div>

      {/* Column 2 — On-Chain & Smart Money */}
      <div className="space-y-4">
        <WhaleActivityWidget />
        <LiquidationWidget />
        <PortfolioWidget />
      </div>

      {/* Column 3 — Technical & Macro */}
      <div className="space-y-4">
        <TechnicalWidget />
        <MacroWidget />
      </div>

      {/* Column 4 — Sentiment, AI, Alerts */}
      <div className="space-y-4">
        <AIBriefWidget />
        <NewsWidget />
        <AlertsWidget />
      </div>
    </div>
  );
}

function PriceFlowView() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <PriceOverview />
      <FundingRatesWidget />
      <LiquidationWidget />
      <ExchangeFlowWidget />
    </div>
  );
}

function OnChainView() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <WhaleActivityWidget />
      <ExchangeFlowWidget />
    </div>
  );
}

function SmartMoneyView() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <WhaleActivityWidget />
    </div>
  );
}

function SentimentView() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <NewsWidget />
      <PriceOverview />
    </div>
  );
}

function TechnicalView() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <div className="lg:col-span-2">
        <TechnicalWidget />
      </div>
    </div>
  );
}

function MacroView() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <MacroWidget />
      <PriceOverview />
    </div>
  );
}

function PortfolioView() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <PortfolioWidget />
      <PriceOverview />
    </div>
  );
}

function AlertsView() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <AlertsWidget />
      <PriceOverview />
    </div>
  );
}

function AIAnalystView() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <div className="lg:col-span-2">
        <AIBriefWidget />
      </div>
    </div>
  );
}

function BTCDashboardView() {
  return <TokenDashboard token="BTC" />;
}

function INJDashboardView() {
  return <TokenDashboard token="INJ" />;
}

function DEXEDashboardView() {
  return <TokenDashboard token="DEXE" />;
}

const VIEW_MAP: Record<string, React.FC> = {
  dashboard: DashboardView,
  "token-btc": BTCDashboardView,
  "token-inj": INJDashboardView,
  "token-dexe": DEXEDashboardView,
  price: PriceFlowView,
  onchain: OnChainView,
  "smart-money": SmartMoneyView,
  sentiment: SentimentView,
  technical: TechnicalView,
  macro: MacroView,
  portfolio: PortfolioView,
  alerts: AlertsView,
  "ai-analyst": AIAnalystView,
};

export default function Home() {
  useMarketData();
  usePollingData(60000);

  const { activeTab, sidebarOpen, toggleSidebar } = useAppStore();
  const ActiveView = VIEW_MAP[activeTab] || DashboardView;

  const [isMobile, setIsMobile] = useState(false);
  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 1024);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  return (
    <div className="flex min-h-screen">
      <Sidebar />

      <main
        className="flex-1 transition-all duration-300"
        style={{ marginLeft: isMobile ? 0 : sidebarOpen ? "14rem" : "4rem" }}
      >
        {/* Header */}
        <header className="sticky top-0 z-40 bg-gray-950/90 backdrop-blur-sm border-b border-gray-800">
          <div className="flex items-center justify-between px-4 h-14">
            <div className="flex items-center gap-3">
              <button
                onClick={toggleSidebar}
                className="text-gray-400 hover:text-white transition-colors"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M3 12h18M3 6h18M3 18h18" />
                </svg>
              </button>
              <h1 className="text-lg font-bold text-white capitalize">
                {activeTab.startsWith("token-")
                  ? `${activeTab.replace("token-", "").toUpperCase()} Dashboard`
                  : activeTab.replace("-", " ")}
              </h1>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-xs text-gray-500">
                {new Date().toLocaleDateString("en-US", {
                  weekday: "short",
                  month: "short",
                  day: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </span>
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" title="Connected" />
            </div>
          </div>
          <TickerBar />
        </header>

        {/* Content */}
        <div className="p-4">
          <ActiveView />
        </div>
      </main>
    </div>
  );
}
