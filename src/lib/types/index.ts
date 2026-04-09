// ============================================
// LAYER 1 — PRICE & ORDER FLOW
// ============================================
export interface Ticker {
  symbol: string;
  price: number;
  change24h: number;
  changePercent24h: number;
  high24h: number;
  low24h: number;
  volume24h: number;
  quoteVolume24h: number;
  timestamp: number;
}

export interface OrderBookLevel {
  price: number;
  quantity: number;
  total: number;
}

export interface OrderBook {
  symbol: string;
  bids: OrderBookLevel[];
  asks: OrderBookLevel[];
  timestamp: number;
  spread: number;
  spreadPercent: number;
}

export interface Liquidation {
  symbol: string;
  side: "long" | "short";
  price: number;
  quantity: number;
  usdValue: number;
  exchange: string;
  timestamp: number;
}

export interface FundingRate {
  symbol: string;
  rate: number;
  nextFundingTime: number;
  exchange: string;
  annualized: number;
}

export interface OpenInterest {
  symbol: string;
  openInterest: number;
  openInterestUsd: number;
  change24h: number;
  exchange: string;
  timestamp: number;
}

export interface CVDData {
  timestamp: number;
  buyVolume: number;
  sellVolume: number;
  delta: number;
  cumDelta: number;
}

export interface Candle {
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

// ============================================
// LAYER 2 — ON-CHAIN INTELLIGENCE
// ============================================
export interface ExchangeFlow {
  exchange: string;
  inflow: number;
  outflow: number;
  netflow: number;
  inflowUsd: number;
  outflowUsd: number;
  netflowUsd: number;
  timestamp: number;
  token: string;
}

export interface WhaleTransaction {
  hash: string;
  from: string;
  to: string;
  amount: number;
  usdValue: number;
  token: string;
  fromLabel?: string;
  toLabel?: string;
  type: "exchange_deposit" | "exchange_withdrawal" | "whale_transfer" | "unknown";
  timestamp: number;
}

export interface WhaleWallet {
  address: string;
  label?: string;
  balance: number;
  balanceUsd: number;
  token: string;
  firstSeen: number;
  pnl?: number;
  tags: string[];
}

export interface MVRVData {
  timestamp: number;
  mvrv: number;
  marketCap: number;
  realizedCap: number;
  zone: "undervalued" | "fair" | "overvalued" | "extreme";
}

export interface NUPLData {
  timestamp: number;
  nupl: number;
  phase: "capitulation" | "hope" | "optimism" | "belief" | "euphoria" | "greed";
}

export interface HolderCostBasis {
  sthCostBasis: number; // Short-term holder
  lthCostBasis: number; // Long-term holder
  currentPrice: number;
  sthPnlPercent: number;
  lthPnlPercent: number;
  timestamp: number;
}

export interface StablecoinRatio {
  ssr: number; // Stablecoin Supply Ratio
  totalStablecoinSupply: number;
  btcMarketCap: number;
  dryPowder: "low" | "medium" | "high";
  timestamp: number;
}

export interface TokenMetrics {
  token: string;
  burnRate?: number;
  stakingRatio?: number;
  tvl?: number;
  tvlChange24h?: number;
  activeAddresses24h?: number;
  feeRevenue24h?: number;
  timestamp: number;
}

// ============================================
// LAYER 3 — SMART MONEY TRACKER
// ============================================
export interface SmartMoneyTrade {
  wallet: string;
  walletLabel?: string;
  token: string;
  action: "buy" | "sell";
  amount: number;
  usdValue: number;
  exchange: "cex" | "dex";
  dex?: string;
  txHash?: string;
  timestamp: number;
  profitability?: number; // Win rate %
}

export interface TokenUnlock {
  token: string;
  amount: number;
  usdValue: number;
  unlockDate: number;
  recipient: string;
  recipientType: "team" | "investor" | "advisor" | "ecosystem" | "treasury";
  percentOfSupply: number;
  cliff: boolean;
}

export interface InsiderActivity {
  wallet: string;
  role: "founder" | "team" | "advisor" | "investor";
  token: string;
  action: "buy" | "sell" | "transfer" | "stake" | "unstake";
  amount: number;
  usdValue: number;
  timestamp: number;
}

// ============================================
// LAYER 4 — SENTIMENT & SOCIAL
// ============================================
export interface FearGreedIndex {
  value: number; // 0-100
  label: "Extreme Fear" | "Fear" | "Neutral" | "Greed" | "Extreme Greed";
  previousClose: number;
  change: number;
  timestamp: number;
}

export interface SocialVolume {
  token: string;
  platform: "twitter" | "reddit" | "telegram" | "discord";
  mentions: number;
  mentionsChange24h: number;
  sentiment: number; // -1 to 1
  timestamp: number;
}

export interface SentimentAnalysis {
  token: string;
  overallSentiment: number; // -1 to 1
  bullishPercent: number;
  bearishPercent: number;
  neutralPercent: number;
  sampleSize: number;
  topBullishTopics: string[];
  topBearishTopics: string[];
  timestamp: number;
}

export interface NewsItem {
  id: string;
  title: string;
  summary: string;
  source: string;
  url: string;
  sentiment: "bullish" | "bearish" | "neutral";
  relevantTokens: string[];
  publishedAt: number;
  importance: "low" | "medium" | "high" | "critical";
}

export interface Narrative {
  name: string;
  description: string;
  tokens: string[];
  momentum: number; // 0-100
  phase: "emerging" | "growing" | "peak" | "declining";
  socialVolume: number;
  pricePerformance7d: number;
  detectedAt: number;
}

// ============================================
// LAYER 5 — TECHNICAL ANALYSIS
// ============================================
export type Timeframe = "15m" | "1h" | "4h" | "1d" | "1w";

export interface TechnicalIndicators {
  symbol: string;
  timeframe: Timeframe;
  rsi: number;
  macd: { macd: number; signal: number; histogram: number };
  ema: { ema20: number; ema50: number; ema100: number; ema200: number };
  sma: { sma20: number; sma50: number; sma200: number };
  bollingerBands: { upper: number; middle: number; lower: number };
  atr: number;
  volume: number;
  volumeSma: number;
  timestamp: number;
}

export interface PatternDetection {
  symbol: string;
  timeframe: Timeframe;
  pattern: string;
  type: "bullish" | "bearish" | "neutral";
  confidence: number;
  priceTarget?: number;
  invalidation?: number;
  detectedAt: number;
}

export interface Divergence {
  symbol: string;
  timeframe: Timeframe;
  indicator: "RSI" | "MACD" | "OBV";
  type: "bullish" | "bearish" | "hidden_bullish" | "hidden_bearish";
  priceStart: number;
  priceEnd: number;
  indicatorStart: number;
  indicatorEnd: number;
  confidence: number;
  timestamp: number;
}

export interface WyckoffPhase {
  symbol: string;
  phase: "accumulation" | "markup" | "distribution" | "markdown";
  subPhase?: string;
  confidence: number;
  volumeProfile: "increasing" | "decreasing" | "climactic";
  timestamp: number;
}

// ============================================
// LAYER 6 — MACRO & CYCLE
// ============================================
export interface HalvingCycle {
  cycleNumber: number;
  halvingDate: number;
  daysSinceHalving: number;
  priceAtHalving: number;
  currentPrice: number;
  roi: number;
  previousCycleComparison: number;
}

export interface DominanceData {
  btcDominance: number;
  ethDominance: number;
  stablecoinDominance: number;
  otherDominance: number;
  altseasonIndex: number; // 0-100, >75 = altseason
  timestamp: number;
}

export interface MacroIndicator {
  name: string;
  value: number;
  change: number;
  signal: "bullish" | "bearish" | "neutral";
  description: string;
  timestamp: number;
}

export interface CorrelationPair {
  asset1: string;
  asset2: string;
  correlation30d: number;
  correlation90d: number;
  correlation1y: number;
}

// ============================================
// LAYER 7 — PORTFOLIO & RISK
// ============================================
export interface Position {
  id: string;
  symbol: string;
  side: "long" | "short";
  entryPrice: number;
  currentPrice: number;
  quantity: number;
  leverage: number;
  stopLoss?: number;
  takeProfit?: number;
  pnl: number;
  pnlPercent: number;
  riskReward?: number;
  openedAt: number;
  notes?: string;
}

export interface DCAEntry {
  id: string;
  symbol: string;
  entries: { price: number; quantity: number; date: number }[];
  averageCost: number;
  totalInvested: number;
  currentValue: number;
  pnl: number;
  pnlPercent: number;
}

export interface PortfolioAsset {
  symbol: string;
  quantity: number;
  averageCost: number;
  currentPrice: number;
  value: number;
  allocation: number; // percentage
  pnl: number;
  pnlPercent: number;
}

export interface ScenarioResult {
  btcPrice: number;
  portfolioValue: number;
  pnl: number;
  pnlPercent: number;
  positionBreakdown: { symbol: string; value: number; pnl: number }[];
}

// ============================================
// LAYER 8 — ALERT SYSTEM
// ============================================
export type AlertType =
  | "price"
  | "volume_spike"
  | "whale_movement"
  | "divergence"
  | "funding_rate"
  | "liquidation_cascade"
  | "news"
  | "custom";

export type AlertChannel = "browser" | "telegram" | "email";

export interface Alert {
  id: string;
  type: AlertType;
  name: string;
  conditions: AlertCondition[];
  channels: AlertChannel[];
  active: boolean;
  triggered: boolean;
  lastTriggered?: number;
  createdAt: number;
}

export interface AlertCondition {
  field: string;
  operator: "gt" | "lt" | "gte" | "lte" | "eq" | "cross_above" | "cross_below";
  value: number;
  timeframe?: Timeframe;
}

export interface AlertEvent {
  id: string;
  alertId: string;
  type: AlertType;
  title: string;
  message: string;
  data: Record<string, unknown>;
  severity: "info" | "warning" | "critical";
  timestamp: number;
  read: boolean;
}

// ============================================
// LAYER 9 — AI ANALYST
// ============================================
export interface DailyBrief {
  date: string;
  marketSummary: string;
  keyEvents: string[];
  watchlist: string[];
  riskLevel: number; // 1-10
  outlook: "bullish" | "bearish" | "neutral";
  actionItems: string[];
  generatedAt: number;
}

export interface TradeJournalEntry {
  id: string;
  symbol: string;
  side: "long" | "short";
  entryPrice: number;
  exitPrice: number;
  quantity: number;
  pnl: number;
  pnlPercent: number;
  entryReason: string;
  exitReason: string;
  mistakes?: string;
  lessons?: string;
  emotionalState: string;
  setupType: string;
  screenshots?: string[];
  entryDate: number;
  exitDate: number;
  aiAnalysis?: string;
}

// ============================================
// COMMON
// ============================================
export type Exchange = "binance" | "coinbase" | "okx" | "bybit";

export interface ApiResponse<T> {
  data: T;
  error?: string;
  timestamp: number;
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  total: number;
  page: number;
  limit: number;
}
