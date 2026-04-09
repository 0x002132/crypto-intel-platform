import { NextRequest, NextResponse } from "next/server";
import {
  fetchSocialMetrics,
  fetchCryptoNews,
  detectNarratives,
  calculateSentimentScore,
} from "@/lib/services/sentiment-service";
import { fetchFearGreedIndex } from "@/lib/services/price-service";
import { getCached, setCache } from "@/lib/cache";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type") || "social";
  const token = searchParams.get("token") || "BTC";

  try {
    switch (type) {
      case "fear-greed": {
        const cached = getCached("fgi", 120000);
        if (cached) return NextResponse.json({ data: cached, timestamp: Date.now() });
        const data = await fetchFearGreedIndex();
        setCache("fgi", data);
        return NextResponse.json({ data, timestamp: Date.now() });
      }
      case "social": {
        const data = await fetchSocialMetrics(token);
        return NextResponse.json({ data, timestamp: Date.now() });
      }
      case "sentiment": {
        const social = await fetchSocialMetrics(token);
        const data = calculateSentimentScore(social);
        return NextResponse.json({ data, timestamp: Date.now() });
      }
      case "news": {
        const cached = getCached("news", 30000); // 30s cache - news updates fast
        if (cached) return NextResponse.json({ data: cached, timestamp: Date.now() });
        const keywords = searchParams.get("keywords")?.split(",") || [];
        const data = await fetchCryptoNews(keywords);
        setCache("news", data);
        return NextResponse.json({ data, timestamp: Date.now() });
      }
      case "narratives": {
        const social = await fetchSocialMetrics(token);
        const news = await fetchCryptoNews();
        const data = detectNarratives(social, news);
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
