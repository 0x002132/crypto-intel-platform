// Layer 1 — Binance WebSocket Service
// Handles real-time price, order book, liquidations, and trade streams

const BINANCE_WS_BASE = "wss://stream.binance.com:9443/ws";
const BINANCE_FUTURES_WS = "wss://fstream.binance.com/ws";

type MessageHandler = (data: unknown) => void;

interface StreamSubscription {
  stream: string;
  handler: MessageHandler;
}

class BinanceWebSocketService {
  private ws: WebSocket | null = null;
  private futuresWs: WebSocket | null = null;
  private subscriptions: Map<string, StreamSubscription> = new Map();
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 10;
  private reconnectDelay = 1000;

  connect(streams: string[], onMessage: MessageHandler): void {
    const streamParam = streams.join("/");
    const url = `${BINANCE_WS_BASE}/${streamParam}`;

    this.ws = new WebSocket(url);

    this.ws.onopen = () => {
      console.log("[Binance WS] Connected to spot streams");
      this.reconnectAttempts = 0;
    };

    this.ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data as string);
        onMessage(data);
      } catch {
        // ignore parse errors
      }
    };

    this.ws.onclose = () => {
      console.log("[Binance WS] Disconnected, reconnecting...");
      this.reconnect(streams, onMessage);
    };

    this.ws.onerror = (err) => {
      console.error("[Binance WS] Error:", err);
    };
  }

  connectFutures(streams: string[], onMessage: MessageHandler): void {
    const streamParam = streams.join("/");
    const url = `${BINANCE_FUTURES_WS}/${streamParam}`;

    this.futuresWs = new WebSocket(url);

    this.futuresWs.onopen = () => {
      console.log("[Binance Futures WS] Connected");
      this.reconnectAttempts = 0;
    };

    this.futuresWs.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data as string);
        onMessage(data);
      } catch {
        // ignore
      }
    };

    this.futuresWs.onclose = () => {
      console.log("[Binance Futures WS] Disconnected, reconnecting...");
      this.reconnectFutures(streams, onMessage);
    };
  }

  private reconnect(streams: string[], onMessage: MessageHandler): void {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      console.error("[Binance WS] Max reconnect attempts reached");
      return;
    }
    this.reconnectAttempts++;
    const delay = this.reconnectDelay * Math.pow(2, this.reconnectAttempts - 1);
    setTimeout(() => this.connect(streams, onMessage), delay);
  }

  private reconnectFutures(streams: string[], onMessage: MessageHandler): void {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) return;
    this.reconnectAttempts++;
    const delay = this.reconnectDelay * Math.pow(2, this.reconnectAttempts - 1);
    setTimeout(() => this.connectFutures(streams, onMessage), delay);
  }

  subscribe(stream: string, handler: MessageHandler): void {
    this.subscriptions.set(stream, { stream, handler });
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(
        JSON.stringify({
          method: "SUBSCRIBE",
          params: [stream],
          id: Date.now(),
        })
      );
    }
  }

  unsubscribe(stream: string): void {
    this.subscriptions.delete(stream);
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(
        JSON.stringify({
          method: "UNSUBSCRIBE",
          params: [stream],
          id: Date.now(),
        })
      );
    }
  }

  disconnect(): void {
    this.ws?.close();
    this.futuresWs?.close();
    this.ws = null;
    this.futuresWs = null;
    this.subscriptions.clear();
  }
}

export const binanceWS = new BinanceWebSocketService();

// Helper: Build ticker stream names
export function tickerStream(symbol: string): string {
  return `${symbol.toLowerCase()}@ticker`;
}

export function klineStream(symbol: string, interval: string): string {
  return `${symbol.toLowerCase()}@kline_${interval}`;
}

export function depthStream(symbol: string, levels: number = 20): string {
  return `${symbol.toLowerCase()}@depth${levels}@100ms`;
}

export function tradeStream(symbol: string): string {
  return `${symbol.toLowerCase()}@aggTrade`;
}

export function liquidationStream(): string {
  return "!forceOrder@arr";
}

// Parse Binance ticker data to our Ticker type
export function parseBinanceTicker(data: Record<string, unknown>) {
  return {
    symbol: data.s as string,
    price: parseFloat(data.c as string),
    change24h: parseFloat(data.p as string),
    changePercent24h: parseFloat(data.P as string),
    high24h: parseFloat(data.h as string),
    low24h: parseFloat(data.l as string),
    volume24h: parseFloat(data.v as string),
    quoteVolume24h: parseFloat(data.q as string),
    timestamp: data.E as number,
  };
}

export function parseBinanceKline(data: Record<string, unknown>) {
  const k = data.k as Record<string, unknown>;
  return {
    time: (k.t as number) / 1000,
    open: parseFloat(k.o as string),
    high: parseFloat(k.h as string),
    low: parseFloat(k.l as string),
    close: parseFloat(k.c as string),
    volume: parseFloat(k.v as string),
  };
}

export function parseBinanceLiquidation(data: Record<string, unknown>) {
  const o = data.o as Record<string, unknown>;
  const price = parseFloat(o.p as string);
  const qty = parseFloat(o.q as string);
  return {
    symbol: o.s as string,
    side: o.S === "SELL" ? ("long" as const) : ("short" as const),
    price,
    quantity: qty,
    usdValue: price * qty,
    exchange: "binance" as const,
    timestamp: o.T as number,
  };
}
