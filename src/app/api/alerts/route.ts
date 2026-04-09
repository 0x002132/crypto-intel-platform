import { NextRequest, NextResponse } from "next/server";
import {
  alertEngine,
  createPriceAlert,
  createVolumeSpikeAlert,
  createFundingRateAlert,
  createWhaleAlert,
  sendTelegramAlert,
} from "@/lib/services/alert-service";

export async function GET() {
  const alerts = alertEngine.getAlerts();
  return NextResponse.json({ data: alerts, timestamp: Date.now() });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { type, params } = body;

    let alert;
    switch (type) {
      case "price":
        alert = createPriceAlert(params.symbol, params.price, params.direction);
        break;
      case "volume":
        alert = createVolumeSpikeAlert(params.symbol, params.multiplier);
        break;
      case "funding":
        alert = createFundingRateAlert(params.symbol, params.threshold);
        break;
      case "whale":
        alert = createWhaleAlert(params.minUsd);
        break;
      default:
        return NextResponse.json({ error: "Unknown alert type" }, { status: 400 });
    }

    alertEngine.addAlert(alert);

    // Send test notification if Telegram configured
    const botToken = process.env.TELEGRAM_BOT_TOKEN;
    const chatId = process.env.TELEGRAM_CHAT_ID;
    if (botToken && chatId && alert.channels.includes("telegram")) {
      await sendTelegramAlert(botToken, chatId, {
        id: "test",
        alertId: alert.id,
        type: alert.type,
        title: `Alert Created: ${alert.name}`,
        message: `New alert configured: ${alert.name}`,
        data: {},
        severity: "info",
        timestamp: Date.now(),
        read: false,
      });
    }

    return NextResponse.json({ data: alert, timestamp: Date.now() });
  } catch (error) {
    return NextResponse.json(
      { error: (error as Error).message },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (id) {
    alertEngine.removeAlert(id);
    return NextResponse.json({ success: true });
  }
  return NextResponse.json({ error: "Missing id" }, { status: 400 });
}
