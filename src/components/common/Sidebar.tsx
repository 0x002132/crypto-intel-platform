"use client";

import { useAppStore } from "@/lib/stores/app-store";
import { cn } from "@/lib/utils/format";

const NAV_ITEMS = [
  { id: "dashboard", label: "Dashboard", icon: "grid" },
  { id: "token-btc", label: "BTC Dashboard", icon: "btc" },
  { id: "token-inj", label: "INJ Dashboard", icon: "inj" },
  { id: "token-dexe", label: "DEXE Dashboard", icon: "dexe" },
  { id: "price", label: "Price & Flow", icon: "chart" },
  { id: "onchain", label: "On-Chain", icon: "link" },
  { id: "smart-money", label: "Smart Money", icon: "eye" },
  { id: "sentiment", label: "Sentiment", icon: "message" },
  { id: "technical", label: "Technical", icon: "activity" },
  { id: "macro", label: "Macro & Cycle", icon: "globe" },
  { id: "portfolio", label: "Portfolio", icon: "briefcase" },
  { id: "alerts", label: "Alerts", icon: "bell" },
  { id: "ai-analyst", label: "AI Analyst", icon: "cpu" },
];

const ICONS: Record<string, string> = {
  grid: "M4 4h6v6H4V4zm10 0h6v6h-6V4zM4 14h6v6H4v-6zm10 0h6v6h-6v-6z",
  chart: "M3 3v18h18M9 17V9m4 8V5m4 12v-4",
  link: "M10 13a5 5 0 007.54.54l3-3a5 5 0 00-7.07-7.07l-1.72 1.71M14 11a5 5 0 00-7.54-.54l-3 3a5 5 0 007.07 7.07l1.71-1.71",
  eye: "M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z M12 9a3 3 0 100 6 3 3 0 000-6z",
  message: "M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2v10z",
  activity: "M22 12h-4l-3 9L9 3l-3 9H2",
  globe: "M12 2a10 10 0 100 20 10 10 0 000-20z M2 12h20 M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z",
  briefcase: "M20 7H4a2 2 0 00-2 2v10a2 2 0 002 2h16a2 2 0 002-2V9a2 2 0 00-2-2z M16 21V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v16",
  bell: "M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9 M13.73 21a2 2 0 01-3.46 0",
  cpu: "M4 4h16v16H4V4z M9 1v3 M15 1v3 M9 20v3 M15 20v3 M20 9h3 M20 14h3 M1 9h3 M1 14h3",
  btc: "M12 2a10 10 0 100 20 10 10 0 000-20z M9 7h4c1.5 0 2.5 1 2.5 2.5S14.5 12 13 12h-4m0 0h4.5c1.5 0 2.5 1 2.5 2.5S15 17 13.5 17H9m1-12v14 M10 5v2m2-2v2m0 10v2m-2-2v2",
  inj: "M12 2a10 10 0 100 20 10 10 0 000-20z M8 8l4 4-4 4m4-8v8",
  dexe: "M12 2a10 10 0 100 20 10 10 0 000-20z M8 7v10m0-10h4c2 0 3 1.5 3 3s-1 3-3 3H8m0 0h4.5c2 0 3 1.5 3 3s-1 3-3 3H8",
};

export function Sidebar() {
  const { activeTab, setActiveTab, sidebarOpen, toggleSidebar, alertEvents } = useAppStore();
  const unreadAlerts = alertEvents.filter((e) => !e.read).length;

  return (
    <>
      {/* Mobile overlay backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-40 lg:hidden"
          onClick={toggleSidebar}
        />
      )}

      <aside
        className={cn(
          "fixed left-0 top-0 h-full bg-gray-950 border-r border-gray-800 z-50 transition-all duration-300 overflow-y-auto",
          // Mobile: slide in/out as overlay
          "lg:translate-x-0",
          sidebarOpen
            ? "w-56 translate-x-0"
            : "w-16 -translate-x-full lg:translate-x-0"
        )}
      >
        {/* Logo */}
        <div className="h-14 flex items-center px-4 border-b border-gray-800">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center flex-shrink-0">
              <span className="text-white font-bold text-sm">CI</span>
            </div>
            {sidebarOpen && (
              <span className="text-white font-bold text-sm whitespace-nowrap">Crypto Intel</span>
            )}
          </div>
        </div>

        {/* Nav */}
        <nav className="mt-4 px-2 space-y-1 pb-4">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                setActiveTab(item.id);
                // Auto-close sidebar on mobile
                if (window.innerWidth < 1024 && sidebarOpen) {
                  toggleSidebar();
                }
              }}
              className={cn(
                "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors relative",
                activeTab === item.id
                  ? "bg-blue-600/20 text-blue-400"
                  : "text-gray-400 hover:text-gray-200 hover:bg-gray-800/50"
              )}
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="flex-shrink-0"
              >
                <path d={ICONS[item.icon]} />
              </svg>
              {sidebarOpen && <span className="whitespace-nowrap">{item.label}</span>}
              {item.id === "alerts" && unreadAlerts > 0 && (
                <span className="absolute right-2 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                  {unreadAlerts > 9 ? "9+" : unreadAlerts}
                </span>
              )}
            </button>
          ))}
        </nav>
      </aside>
    </>
  );
}
