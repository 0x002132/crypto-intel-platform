"use client";

import { useState } from "react";
import { Card } from "@/components/common/Card";
import { useAppStore } from "@/lib/stores/app-store";
import { cn } from "@/lib/utils/format";

export function AIBriefWidget() {
  const { dailyBrief, setDailyBrief } = useAppStore();
  const [loading, setLoading] = useState(false);
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [mode, setMode] = useState<"brief" | "ask">("brief");

  async function generateBrief() {
    setLoading(true);
    try {
      const res = await fetch("/api/ai-brief");
      const data = await res.json();
      if (data.data) setDailyBrief(data.data);
    } catch {
      // silent
    }
    setLoading(false);
  }

  async function askQuestion() {
    if (!question.trim()) return;
    setLoading(true);
    try {
      const res = await fetch("/api/ai-brief", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question }),
      });
      const data = await res.json();
      if (data.data) setAnswer(data.data);
    } catch {
      setAnswer("Failed to get analysis. Check your API key.");
    }
    setLoading(false);
  }

  const outlookConfig = {
    bullish: { color: "text-green-400", bg: "bg-green-500/10" },
    bearish: { color: "text-red-400", bg: "bg-red-500/10" },
    neutral: { color: "text-yellow-400", bg: "bg-yellow-500/10" },
  };

  return (
    <Card
      title="AI Analyst"
      subtitle="Powered by Claude"
      headerAction={
        <div className="flex gap-1">
          <button
            onClick={() => setMode("brief")}
            className={cn(
              "px-2 py-1 rounded text-xs",
              mode === "brief" ? "bg-blue-600/20 text-blue-400" : "text-gray-500"
            )}
          >
            Daily Brief
          </button>
          <button
            onClick={() => setMode("ask")}
            className={cn(
              "px-2 py-1 rounded text-xs",
              mode === "ask" ? "bg-blue-600/20 text-blue-400" : "text-gray-500"
            )}
          >
            Ask AI
          </button>
        </div>
      }
    >
      {mode === "brief" && (
        <div className="space-y-3">
          {!dailyBrief ? (
            <div className="text-center py-6">
              <p className="text-xs text-gray-500 mb-3">
                Generate your daily market intelligence brief
              </p>
              <button
                onClick={generateBrief}
                disabled={loading}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-700 text-white text-xs rounded-lg transition-colors"
              >
                {loading ? "Generating..." : "Generate Daily Brief"}
              </button>
            </div>
          ) : (
            <>
              {/* Outlook badge */}
              <div className="flex items-center justify-between">
                <span
                  className={cn(
                    "px-3 py-1 rounded-full text-xs font-semibold uppercase",
                    outlookConfig[dailyBrief.outlook].bg,
                    outlookConfig[dailyBrief.outlook].color
                  )}
                >
                  {dailyBrief.outlook}
                </span>
                <span className="text-xs text-gray-500">
                  Risk: {dailyBrief.riskLevel}/10
                </span>
              </div>

              {/* Summary */}
              <p className="text-xs text-gray-300 leading-relaxed">
                {dailyBrief.marketSummary}
              </p>

              {/* Key Events */}
              {dailyBrief.keyEvents.length > 0 && (
                <div>
                  <h4 className="text-[10px] text-gray-500 uppercase tracking-wide mb-1">Key Events</h4>
                  <ul className="space-y-1">
                    {dailyBrief.keyEvents.map((event, i) => (
                      <li key={i} className="text-xs text-gray-400 flex gap-2">
                        <span className="text-blue-400">•</span>
                        {event}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Action Items */}
              {dailyBrief.actionItems.length > 0 && (
                <div>
                  <h4 className="text-[10px] text-gray-500 uppercase tracking-wide mb-1">Action Items</h4>
                  <ul className="space-y-1">
                    {dailyBrief.actionItems.map((item, i) => (
                      <li key={i} className="text-xs text-gray-400 flex gap-2">
                        <span className="text-purple-400">→</span>
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <button
                onClick={generateBrief}
                disabled={loading}
                className="w-full mt-2 py-1.5 bg-gray-800 hover:bg-gray-700 disabled:bg-gray-800/50 text-gray-400 text-xs rounded-lg transition-colors"
              >
                {loading ? "Regenerating..." : "Refresh Brief"}
              </button>
            </>
          )}
        </div>
      )}

      {mode === "ask" && (
        <div className="space-y-3">
          <div className="flex gap-2">
            <input
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && askQuestion()}
              placeholder="Ask about market conditions..."
              className="flex-1 bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-blue-500"
            />
            <button
              onClick={askQuestion}
              disabled={loading || !question.trim()}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-700 text-white text-xs rounded-lg transition-colors"
            >
              {loading ? "..." : "Ask"}
            </button>
          </div>

          {answer && (
            <div className="bg-gray-800/50 rounded-lg p-3">
              <p className="text-xs text-gray-300 leading-relaxed whitespace-pre-wrap">
                {answer}
              </p>
            </div>
          )}

          {/* Quick questions */}
          <div className="flex flex-wrap gap-1.5">
            {[
              "Is BTC overbought right now?",
              "What's the risk of a crash this week?",
              "Should I take profit on my longs?",
              "What narrative is trending?",
            ].map((q) => (
              <button
                key={q}
                onClick={() => {
                  setQuestion(q);
                  askQuestion();
                }}
                className="px-2 py-1 bg-gray-800 hover:bg-gray-700 text-gray-400 text-[10px] rounded transition-colors"
              >
                {q}
              </button>
            ))}
          </div>
        </div>
      )}
    </Card>
  );
}
