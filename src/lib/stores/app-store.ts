import { create } from "zustand";
import type {
  Ticker,
  OrderBook,
  Liquidation,
  FundingRate,
  OpenInterest,
  CVDData,
  ExchangeFlow,
  WhaleTransaction,
  FearGreedIndex,
  NewsItem,
  AlertEvent,
  Position,
  PortfolioAsset,
  DailyBrief,
  DominanceData,
  Narrative,
  Candle,
} from "@/lib/types";

interface AppState {
  // Layer 1 — Price
  tickers: Record<string, Ticker>;
  orderBook: OrderBook | null;
  liquidations: Liquidation[];
  fundingRates: FundingRate[];
  openInterest: OpenInterest[];
  cvdData: CVDData[];
  candles: Record<string, Candle[]>;
  selectedSymbol: string;
  setSelectedSymbol: (symbol: string) => void;
  updateTicker: (ticker: Ticker) => void;
  updateOrderBook: (ob: OrderBook) => void;
  addLiquidation: (liq: Liquidation) => void;
  setFundingRates: (rates: FundingRate[]) => void;
  setOpenInterest: (oi: OpenInterest[]) => void;
  addCVDData: (data: CVDData) => void;
  setCandles: (symbol: string, candles: Candle[]) => void;

  // Layer 2 — On-Chain
  exchangeFlows: ExchangeFlow[];
  whaleTransactions: WhaleTransaction[];
  setExchangeFlows: (flows: ExchangeFlow[]) => void;
  addWhaleTransaction: (tx: WhaleTransaction) => void;

  // Layer 4 — Sentiment
  fearGreedIndex: FearGreedIndex | null;
  news: NewsItem[];
  narratives: Narrative[];
  setFearGreedIndex: (fgi: FearGreedIndex) => void;
  setNews: (news: NewsItem[]) => void;
  setNarratives: (narratives: Narrative[]) => void;

  // Layer 6 — Macro
  dominance: DominanceData | null;
  setDominance: (d: DominanceData) => void;

  // Layer 7 — Portfolio
  positions: Position[];
  portfolio: PortfolioAsset[];
  setPositions: (positions: Position[]) => void;
  addPosition: (position: Position) => void;
  removePosition: (id: string) => void;
  setPortfolio: (assets: PortfolioAsset[]) => void;

  // Layer 8 — Alerts
  alertEvents: AlertEvent[];
  addAlertEvent: (event: AlertEvent) => void;
  markAlertRead: (id: string) => void;

  // Layer 9 — AI
  dailyBrief: DailyBrief | null;
  setDailyBrief: (brief: DailyBrief) => void;

  // UI State
  sidebarOpen: boolean;
  activeTab: string;
  toggleSidebar: () => void;
  setActiveTab: (tab: string) => void;
}

export const useAppStore = create<AppState>((set) => ({
  // Layer 1
  tickers: {},
  orderBook: null,
  liquidations: [],
  fundingRates: [],
  openInterest: [],
  cvdData: [],
  candles: {},
  selectedSymbol: "BTCUSDT",
  setSelectedSymbol: (symbol) => set({ selectedSymbol: symbol }),
  updateTicker: (ticker) =>
    set((s) => ({ tickers: { ...s.tickers, [ticker.symbol]: ticker } })),
  updateOrderBook: (ob) => set({ orderBook: ob }),
  addLiquidation: (liq) =>
    set((s) => ({ liquidations: [liq, ...s.liquidations].slice(0, 100) })),
  setFundingRates: (rates) => set({ fundingRates: rates }),
  setOpenInterest: (oi) => set({ openInterest: oi }),
  addCVDData: (data) =>
    set((s) => ({ cvdData: [...s.cvdData, data].slice(-500) })),
  setCandles: (symbol, candles) =>
    set((s) => ({ candles: { ...s.candles, [symbol]: candles } })),

  // Layer 2
  exchangeFlows: [],
  whaleTransactions: [],
  setExchangeFlows: (flows) => set({ exchangeFlows: flows }),
  addWhaleTransaction: (tx) =>
    set((s) => ({
      whaleTransactions: [tx, ...s.whaleTransactions].slice(0, 200),
    })),

  // Layer 4
  fearGreedIndex: null,
  news: [],
  narratives: [],
  setFearGreedIndex: (fgi) => set({ fearGreedIndex: fgi }),
  setNews: (news) => set({ news }),
  setNarratives: (narratives) => set({ narratives }),

  // Layer 6
  dominance: null,
  setDominance: (d) => set({ dominance: d }),

  // Layer 7
  positions: [],
  portfolio: [],
  setPositions: (positions) => set({ positions }),
  addPosition: (position) =>
    set((s) => ({ positions: [...s.positions, position] })),
  removePosition: (id) =>
    set((s) => ({ positions: s.positions.filter((p) => p.id !== id) })),
  setPortfolio: (assets) => set({ portfolio: assets }),

  // Layer 8
  alertEvents: [],
  addAlertEvent: (event) =>
    set((s) => ({ alertEvents: [event, ...s.alertEvents].slice(0, 500) })),
  markAlertRead: (id) =>
    set((s) => ({
      alertEvents: s.alertEvents.map((e) =>
        e.id === id ? { ...e, read: true } : e
      ),
    })),

  // Layer 9
  dailyBrief: null,
  setDailyBrief: (brief) => set({ dailyBrief: brief }),

  // UI
  sidebarOpen: true,
  activeTab: "dashboard",
  toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
  setActiveTab: (tab) => set({ activeTab: tab }),
}));
