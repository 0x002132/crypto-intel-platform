// Layer 3 — Smart Money Tracker Service

import type { SmartMoneyTrade, TokenUnlock, InsiderActivity } from "@/lib/types";

const TOKEN_UNLOCKS_API = "https://token.unlocks.app/api";

// Known smart money wallets (expandable)
const SMART_MONEY_WALLETS: Record<string, string> = {
  "0x28C6c06298d514Db089934071355E5743bf21d60": "Binance Hot Wallet",
  "0x21a31Ee1afC51d94C2eFcCAa2092aD1028285549": "Binance Hot Wallet 2",
  "0xDFd5293D8e347dFe59E90eFd55b2956a1343963d": "Binance Hot Wallet 3",
  "0xA090e606E30bD747d4E6245a1517EbE430F0057e": "Wintermute",
  "0xDBF5E9c5206d0dB70a90108bf936DA60221dC080": "Wintermute 2",
  "0x56Eddb7aa87536c09CCc2793473599fD21A8b17F": "Alameda Research",
  "0x46340b20830761efd32832A74d7169B29FEB9758": "Paradigm",
  "0x9B68c14e936104e9a7a24c712BEecdc220002984": "a]16z",
};

export function getSmartMoneyLabel(address: string): string | undefined {
  return SMART_MONEY_WALLETS[address];
}

export async function fetchTokenUnlocks(
  token: string
): Promise<TokenUnlock[]> {
  // In production, use Token Unlocks API
  // Fallback to simulated data for demo
  const sampleUnlocks: TokenUnlock[] = [
    {
      token: "ARB",
      amount: 92_650_000,
      usdValue: 92_650_000 * 1.2,
      unlockDate: Date.now() + 7 * 24 * 3600 * 1000,
      recipient: "Team",
      recipientType: "team",
      percentOfSupply: 0.73,
      cliff: false,
    },
    {
      token: "OP",
      amount: 31_340_000,
      usdValue: 31_340_000 * 2.5,
      unlockDate: Date.now() + 14 * 24 * 3600 * 1000,
      recipient: "Core Contributors",
      recipientType: "team",
      percentOfSupply: 0.72,
      cliff: false,
    },
    {
      token: "APT",
      amount: 11_310_000,
      usdValue: 11_310_000 * 8.5,
      unlockDate: Date.now() + 5 * 24 * 3600 * 1000,
      recipient: "Foundation",
      recipientType: "ecosystem",
      percentOfSupply: 1.03,
      cliff: true,
    },
    {
      token: "INJ",
      amount: 1_500_000,
      usdValue: 1_500_000 * 25,
      unlockDate: Date.now() + 21 * 24 * 3600 * 1000,
      recipient: "Ecosystem Growth",
      recipientType: "ecosystem",
      percentOfSupply: 1.5,
      cliff: false,
    },
  ];

  if (token) {
    return sampleUnlocks.filter(
      (u) => u.token.toUpperCase() === token.toUpperCase()
    );
  }
  return sampleUnlocks;
}

export function analyzeSmartMoneyFlow(
  trades: SmartMoneyTrade[]
): {
  netFlow: number;
  buyVolume: number;
  sellVolume: number;
  topBuyers: string[];
  topSellers: string[];
  signal: "accumulating" | "distributing" | "neutral";
} {
  let buyVolume = 0;
  let sellVolume = 0;
  const buyerVolumes: Record<string, number> = {};
  const sellerVolumes: Record<string, number> = {};

  for (const trade of trades) {
    if (trade.action === "buy") {
      buyVolume += trade.usdValue;
      buyerVolumes[trade.wallet] =
        (buyerVolumes[trade.wallet] || 0) + trade.usdValue;
    } else {
      sellVolume += trade.usdValue;
      sellerVolumes[trade.wallet] =
        (sellerVolumes[trade.wallet] || 0) + trade.usdValue;
    }
  }

  const netFlow = buyVolume - sellVolume;
  const ratio = buyVolume / (sellVolume || 1);

  return {
    netFlow,
    buyVolume,
    sellVolume,
    topBuyers: Object.entries(buyerVolumes)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 5)
      .map(([wallet]) => wallet),
    topSellers: Object.entries(sellerVolumes)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 5)
      .map(([wallet]) => wallet),
    signal: ratio > 1.5 ? "accumulating" : ratio < 0.67 ? "distributing" : "neutral",
  };
}

export function formatInsiderActivity(activity: InsiderActivity): string {
  const actionEmoji = {
    buy: "🟢",
    sell: "🔴",
    transfer: "🟡",
    stake: "🔵",
    unstake: "🟠",
  };
  return `${actionEmoji[activity.action]} ${activity.role.toUpperCase()} ${activity.action} ${activity.amount.toLocaleString()} ${activity.token} ($${activity.usdValue.toLocaleString()})`;
}
