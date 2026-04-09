// Layer 8 — Alert System Service

import type { Alert, AlertCondition, AlertEvent, AlertType } from "@/lib/types";

class AlertEngine {
  private alerts: Map<string, Alert> = new Map();
  private handlers: ((event: AlertEvent) => void)[] = [];

  addAlert(alert: Alert): void {
    this.alerts.set(alert.id, alert);
  }

  removeAlert(id: string): void {
    this.alerts.delete(id);
  }

  toggleAlert(id: string): void {
    const alert = this.alerts.get(id);
    if (alert) {
      alert.active = !alert.active;
    }
  }

  onAlert(handler: (event: AlertEvent) => void): () => void {
    this.handlers.push(handler);
    return () => {
      this.handlers = this.handlers.filter((h) => h !== handler);
    };
  }

  private emit(event: AlertEvent): void {
    for (const handler of this.handlers) {
      handler(event);
    }
  }

  // Check all active alerts against current data
  evaluate(data: Record<string, number>): AlertEvent[] {
    const events: AlertEvent[] = [];

    for (const [, alert] of this.alerts) {
      if (!alert.active) continue;

      const triggered = alert.conditions.every((condition) =>
        this.checkCondition(condition, data)
      );

      if (triggered && !alert.triggered) {
        alert.triggered = true;
        alert.lastTriggered = Date.now();

        const event: AlertEvent = {
          id: `evt_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          alertId: alert.id,
          type: alert.type,
          title: alert.name,
          message: this.formatAlertMessage(alert, data),
          data,
          severity: this.getSeverity(alert.type),
          timestamp: Date.now(),
          read: false,
        };

        events.push(event);
        this.emit(event);
      } else if (!triggered) {
        alert.triggered = false;
      }
    }

    return events;
  }

  private checkCondition(
    condition: AlertCondition,
    data: Record<string, number>
  ): boolean {
    const value = data[condition.field];
    if (value === undefined) return false;

    switch (condition.operator) {
      case "gt": return value > condition.value;
      case "lt": return value < condition.value;
      case "gte": return value >= condition.value;
      case "lte": return value <= condition.value;
      case "eq": return value === condition.value;
      case "cross_above": return value >= condition.value;
      case "cross_below": return value <= condition.value;
      default: return false;
    }
  }

  private getSeverity(type: AlertType): AlertEvent["severity"] {
    switch (type) {
      case "liquidation_cascade":
      case "whale_movement":
        return "critical";
      case "volume_spike":
      case "divergence":
      case "funding_rate":
        return "warning";
      default:
        return "info";
    }
  }

  private formatAlertMessage(
    alert: Alert,
    data: Record<string, number>
  ): string {
    const conditions = alert.conditions
      .map((c) => `${c.field} ${c.operator} ${c.value} (current: ${data[c.field]})`)
      .join(", ");
    return `Alert "${alert.name}" triggered: ${conditions}`;
  }

  getAlerts(): Alert[] {
    return Array.from(this.alerts.values());
  }

  getAlert(id: string): Alert | undefined {
    return this.alerts.get(id);
  }
}

export const alertEngine = new AlertEngine();

// Pre-built alert templates
export function createPriceAlert(
  symbol: string,
  price: number,
  direction: "above" | "below"
): Alert {
  return {
    id: `alert_price_${Date.now()}`,
    type: "price",
    name: `${symbol} ${direction} $${price.toLocaleString()}`,
    conditions: [
      {
        field: `price_${symbol}`,
        operator: direction === "above" ? "cross_above" : "cross_below",
        value: price,
      },
    ],
    channels: ["browser", "telegram"],
    active: true,
    triggered: false,
    createdAt: Date.now(),
  };
}

export function createVolumeSpikeAlert(
  symbol: string,
  multiplier: number = 5
): Alert {
  return {
    id: `alert_vol_${Date.now()}`,
    type: "volume_spike",
    name: `${symbol} Volume ${multiplier}x Spike`,
    conditions: [
      {
        field: `volume_ratio_${symbol}`,
        operator: "gt",
        value: multiplier,
      },
    ],
    channels: ["browser", "telegram"],
    active: true,
    triggered: false,
    createdAt: Date.now(),
  };
}

export function createFundingRateAlert(
  symbol: string,
  threshold: number = 0.1
): Alert {
  return {
    id: `alert_fr_${Date.now()}`,
    type: "funding_rate",
    name: `${symbol} Funding Rate Extreme (>${threshold}%)`,
    conditions: [
      {
        field: `funding_${symbol}`,
        operator: "gt",
        value: threshold,
      },
    ],
    channels: ["browser", "telegram"],
    active: true,
    triggered: false,
    createdAt: Date.now(),
  };
}

export function createWhaleAlert(minUsd: number = 1000000): Alert {
  return {
    id: `alert_whale_${Date.now()}`,
    type: "whale_movement",
    name: `Whale Transfer > $${(minUsd / 1000000).toFixed(0)}M`,
    conditions: [
      {
        field: "whale_transfer_usd",
        operator: "gt",
        value: minUsd,
      },
    ],
    channels: ["browser", "telegram"],
    active: true,
    triggered: false,
    createdAt: Date.now(),
  };
}

// Telegram Bot Integration
export async function sendTelegramAlert(
  botToken: string,
  chatId: string,
  event: AlertEvent
): Promise<boolean> {
  const severityEmoji = {
    info: "ℹ️",
    warning: "⚠️",
    critical: "🚨",
  };

  const message = `${severityEmoji[event.severity]} *${event.title}*\n\n${event.message}\n\n_${new Date(event.timestamp).toLocaleString()}_`;

  try {
    const res = await fetch(
      `https://api.telegram.org/bot${botToken}/sendMessage`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: chatId,
          text: message,
          parse_mode: "Markdown",
        }),
      }
    );
    return res.ok;
  } catch {
    console.error("[Telegram] Failed to send alert");
    return false;
  }
}
