import { NextRequest, NextResponse } from "next/server";
import type { FxData } from "@/lib/types";

export const revalidate = 600;

const ALLOWED_BASE = new Set(["USD", "EUR", "IDR", "SGD", "JPY", "GBP", "AUD", "MYR", "CNY", "KRW", "THB", "PHP", "INR", "AED", "CHF", "HKD"]);
const ALLOWED_SYMBOLS = ALLOWED_BASE;

function isoDay(d: Date): string {
  return d.toISOString().slice(0, 10);
}

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const base = (sp.get("base") ?? "USD").toUpperCase();
  const quote = (sp.get("quote") ?? "IDR").toUpperCase();
  if (!ALLOWED_BASE.has(base) || !ALLOWED_SYMBOLS.has(quote)) {
    return NextResponse.json({ error: "Mata uang tidak didukung" }, { status: 400 });
  }

  try {
    const latestRes = await fetch(`https://api.frankfurter.app/latest?from=${base}`, {
      next: { revalidate: 600 },
    });
    if (!latestRes.ok) throw new Error(`frankfurter ${latestRes.status}`);
    const latest = await latestRes.json();
    const rates: Record<string, number> = latest.rates ?? {};

    const end = new Date();
    const start = new Date(end.getTime() - 31 * 86400000);
    let series: { date: string; value: number }[] = [];
    const seriesCurrency = quote;

    if (quote !== base) {
      const histRes = await fetch(
        `https://api.frankfurter.app/${isoDay(start)}..${isoDay(end)}?from=${base}&to=${quote}`,
        { next: { revalidate: 600 } }
      );
      if (histRes.ok) {
        const hist = await histRes.json();
        const histRates: Record<string, { [k: string]: number }> = hist.rates ?? {};
        series = Object.entries(histRates)
          .map(([date, r]) => ({ date, value: r[quote] }))
          .filter((p) => typeof p.value === "number" && Number.isFinite(p.value))
          .sort((a, b) => a.date.localeCompare(b.date));
      }
    }

    const data: FxData = {
      base,
      date: typeof latest.date === "string" ? latest.date : isoDay(end),
      rates,
      series,
      seriesCurrency,
    };
    return NextResponse.json(data);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal ambil data kurs" },
      { status: 502 }
    );
  }
}
