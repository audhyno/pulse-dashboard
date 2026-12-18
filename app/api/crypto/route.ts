import { NextRequest, NextResponse } from "next/server";
import type { CryptoData, Coin } from "@/lib/types";

export const revalidate = 120;

const ALLOWED_VS = new Set(["usd", "idr", "eur", "btc"]);

function num(v: unknown): number {
  return typeof v === "number" && Number.isFinite(v) ? v : 0;
}

function nullable(v: unknown): number | null {
  return typeof v === "number" && Number.isFinite(v) ? v : null;
}

export async function GET(req: NextRequest) {
  const raw = (req.nextUrl.searchParams.get("vs") ?? "usd").toLowerCase();
  const vs = ALLOWED_VS.has(raw) ? raw : "usd";

  const marketsUrl = new URL("https://api.coingecko.com/api/v3/coins/markets");
  marketsUrl.searchParams.set("vs_currency", vs);
  marketsUrl.searchParams.set("order", "market_cap_desc");
  marketsUrl.searchParams.set("per_page", "12");
  marketsUrl.searchParams.set("page", "1");
  marketsUrl.searchParams.set("sparkline", "true");
  marketsUrl.searchParams.set("price_change_percentage", "24h,7d");

  try {
    const [marketsRes, globalRes] = await Promise.all([
      fetch(marketsUrl, { next: { revalidate: 120 } }),
      fetch("https://api.coingecko.com/api/v3/global", { next: { revalidate: 300 } }).catch(() => null),
    ]);

    if (!marketsRes.ok) throw new Error(`coingecko ${marketsRes.status}`);
    const markets = (await marketsRes.json()) as Record<string, unknown>[];
    if (!Array.isArray(markets)) throw new Error("respons crypto tidak valid");

    const coins: Coin[] = markets.map((m) => ({
      id: String(m.id ?? ""),
      symbol: String(m.symbol ?? "").toUpperCase(),
      name: String(m.name ?? ""),
      image: String(m.image ?? ""),
      price: num(m.current_price),
      change24h: nullable(m.price_change_percentage_24h_in_currency ?? m.price_change_percentage_24h),
      change7d: nullable(m.price_change_percentage_7d_in_currency),
      marketCap: num(m.market_cap),
      volume: num(m.total_volume),
      sparkline: (((m.sparkline_in_7d as { price?: unknown[] } | undefined)?.price ?? []) as unknown[])
        .map((p) => num(p))
        .filter((p) => p > 0),
    }));

    let global: CryptoData["global"] = null;
    if (globalRes && globalRes.ok) {
      const g = await globalRes.json().catch(() => null);
      const gd = g?.data;
      if (gd) {
        global = {
          marketCap: num(gd.total_market_cap?.[vs]),
          volume: num(gd.total_volume?.[vs]),
          btcDominance: num(gd.market_cap_percentage?.btc),
          marketCapChange: num(gd.market_cap_change_percentage_24h_usd),
        };
      }
    }

    const payload: CryptoData = { vs, coins, global };
    return NextResponse.json(payload);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal ambil data crypto" },
      { status: 502 }
    );
  }
}
