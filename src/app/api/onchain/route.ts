import { NextRequest, NextResponse } from "next/server";
import {
  fetchWhaleTransactions,
  fetchExchangeNetflow,
  fetchTVL,
  fetchStablecoinSupply,
} from "@/lib/services/onchain-service";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type") || "whale";
  const token = searchParams.get("token") || "BTC";

  try {
    switch (type) {
      case "whale": {
        const apiKey = process.env.WHALE_ALERT_API_KEY || "";
        const minValue = parseInt(searchParams.get("min") || "500000");
        const data = await fetchWhaleTransactions(apiKey, minValue);
        return NextResponse.json({ data, timestamp: Date.now() });
      }
      case "exchange-flow": {
        const data = await fetchExchangeNetflow(token);
        return NextResponse.json({ data, timestamp: Date.now() });
      }
      case "tvl": {
        const protocol = searchParams.get("protocol") || undefined;
        const data = await fetchTVL(protocol);
        return NextResponse.json({ data, timestamp: Date.now() });
      }
      case "stablecoin": {
        const data = await fetchStablecoinSupply();
        return NextResponse.json({ data, timestamp: Date.now() });
      }
      default:
        return NextResponse.json({ error: "Unknown type" }, { status: 400 });
    }
  } catch (error) {
    return NextResponse.json(
      { error: (error as Error).message },
      { status: 500 }
    );
  }
}
