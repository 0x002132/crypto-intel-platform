import { NextRequest, NextResponse } from "next/server";
import {
  getHalvingCycleData,
  fetchMacroIndicators,
  getDefaultCorrelations,
  getUpcomingFOMC,
} from "@/lib/services/macro-service";
import { fetchGlobalMarketData } from "@/lib/services/price-service";
import { getCached, setCache } from "@/lib/cache";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type") || "macro";

  try {
    switch (type) {
      case "macro": {
        const data = await fetchMacroIndicators();
        return NextResponse.json({ data, timestamp: Date.now() });
      }
      case "dominance": {
        const cached = getCached("dominance", 120000);
        if (cached) return NextResponse.json({ data: cached, timestamp: Date.now() });
        const data = await fetchGlobalMarketData();
        setCache("dominance", data);
        return NextResponse.json({ data, timestamp: Date.now() });
      }
      case "halving": {
        const btcPrice = parseFloat(searchParams.get("price") || "65000");
        const data = getHalvingCycleData(btcPrice);
        return NextResponse.json({ data, timestamp: Date.now() });
      }
      case "correlations": {
        const data = getDefaultCorrelations();
        return NextResponse.json({ data, timestamp: Date.now() });
      }
      case "fomc": {
        const data = getUpcomingFOMC();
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
