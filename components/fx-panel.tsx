"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { ArrowRightLeft, RefreshCw } from "lucide-react";
import type { FxData } from "@/lib/types";
import { fmtNumber } from "@/lib/format";
import { AreaChart } from "./charts";
import { ErrorState, Loading } from "./states";
import { useRefresh } from "@/lib/hooks";

const BASES = ["USD", "EUR", "IDR", "SGD", "JPY", "GBP", "AUD", "MYR", "CNY"];
const QUOTES = ["IDR", "USD", "EUR", "SGD", "JPY", "GBP", "AUD", "MYR", "CNY", "KRW", "THB", "PHP", "INR", "AED", "CHF", "HKD"];

export function FxPanel() {
  const [base, setBase] = useState("USD");
  const [quote, setQuote] = useState("IDR");
  const [data, setData] = useState<FxData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [amount, setAmount] = useState("1");
  const [flipped, setFlipped] = useState(false);

  const load = useCallback(async (b: string, q: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/fx?base=${b}&quote=${q}`, { cache: "no-store" });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Gagal ambil kurs");
      setData(json as FxData);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal ambil kurs");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load(base, quote);
  }, [base, quote, load]);

  useRefresh(600_000, () => load(base, quote));

  const rate = useMemo(() => {
    if (!data) return null;
    if (base === quote) return 1;
    return data.rates[quote] ?? null;
  }, [data, base, quote]);

  const amt = Number(amount.replace(",", ".")) || 0;
  const converted = rate !== null ? amt * rate : null;

  const change = useMemo(() => {
    if (!data || data.series.length < 2) return null;
    const first = data.series[0].value;
    const last = data.series[data.series.length - 1].value;
    return ((last - first) / first) * 100;
  }, [data]);

  const swap = () => {
    const b = base;
    setBase(quote);
    setQuote(b);
    setFlipped((f) => !f);
  };

  return (
    <section className="card p-5 sm:p-6 rise" aria-label="Kurs">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="grid h-8 w-8 place-items-center rounded-xl bg-sky-400/15 text-sky-300">
            <ArrowRightLeft size={16} />
          </span>
          <div>
            <h2 className="text-sm font-bold tracking-tight">Kurs Mata Uang</h2>
            <p className="text-[11px]" style={{ color: "var(--muted)" }}>
              Frankfurter (ECB) {data ? `· update ${data.date}` : ""}
            </p>
          </div>
        </div>
        <button type="button" className="btn !px-2.5 !py-1.5" onClick={() => load(base, quote)} aria-label="Muat ulang kurs">
          <RefreshCw size={14} className={loading ? "spin" : ""} />
        </button>
      </header>

      <div className="mt-4 flex items-end gap-2">
        <label className="flex-1">
          <span className="mb-1 block text-[10px] font-semibold uppercase tracking-wide" style={{ color: "var(--faint)" }}>
            Dari
          </span>
          <input
            className="input"
            value={amount}
            onChange={(e) => setAmount(e.target.value.replace(/[^0-9.,]/g, ""))}
            inputMode="decimal"
            aria-label="Jumlah"
          />
        </label>
        <select className="select !w-[92px]" value={base} onChange={(e) => setBase(e.target.value)} aria-label="Mata uang asal">
          {!BASES.includes(base) && <option value={base}>{base}</option>}
          {BASES.map((b) => (
            <option key={b} value={b}>
              {b}
            </option>
          ))}
        </select>
        <button type="button" className="btn !px-2.5 !py-2" onClick={swap} aria-label="Tukar mata uang" title="Tukar">
          <ArrowRightLeft size={14} className={flipped ? "rotate-180 transition-transform" : "transition-transform"} />
        </button>
        <select className="select !w-[92px]" value={quote} onChange={(e) => setQuote(e.target.value)} aria-label="Mata uang tujuan">
          {QUOTES.map((q) => (
            <option key={q} value={q}>
              {q}
            </option>
          ))}
        </select>
      </div>

      {rate !== null && (
        <div className="mt-4 rounded-2xl border p-4" style={{ borderColor: "rgba(52,245,197,0.3)", background: "rgba(52,245,197,0.06)" }}>
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div className="text-2xl font-extrabold tracking-tight tabular-nums">
              {fmtNumber(converted ?? 0, converted !== null && converted !== 0 && Math.abs(converted) < 1 ? 5 : 2)}{" "}
              <span className="text-base" style={{ color: "var(--muted)" }}>{quote}</span>
            </div>
            <div className="text-xs font-semibold tabular-nums" style={{ color: "var(--muted)" }}>
              1 {base} = <span className="font-mono">{fmtNumber(rate, rate < 1 ? 5 : 2)}</span> {quote}
            </div>
          </div>
          {change !== null && (
            <div className="mt-1 text-[11px] font-semibold" style={{ color: change >= 0 ? "#34f5c5" : "#fb7185" }}>
              {change >= 0 ? "▲" : "▼"} {Math.abs(change).toFixed(2)}% dalam 30 hari
            </div>
          )}
        </div>
      )}

      {error && !data && <ErrorState message={error} onRetry={() => load(base, quote)} />}
      {!data && !error && <Loading label="Mengambil data kurs..." />}

      {data && data.series.length > 1 && (
        <div className="mt-3">
          <div className="mb-1 flex items-center justify-between text-[10px] font-semibold uppercase tracking-wider" style={{ color: "var(--faint)" }}>
            <span>Riwayat 30 hari · {base}/{quote}</span>
          </div>
          <AreaChart
            data={data.series}
            height={150}
            positive={(change ?? 0) >= 0}
            valueFormat={(v) => fmtNumber(v, Math.abs(v) < 0.01 ? 5 : Math.abs(v) < 10 ? 3 : 0)}
          />
        </div>
      )}

      {data && (
        <div className="mt-3">
          <div className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider" style={{ color: "var(--faint)" }}>
            1 {base} =
          </div>
          <div className="no-scrollbar flex gap-1.5 overflow-x-auto pb-1">
            {["IDR", "USD", "EUR", "SGD", "JPY", "AUD", "MYR", "CNY", "GBP"]
              .filter((c) => c !== base)
              .map((c) => {
                const r = c === base ? 1 : data.rates[c] ?? null;
                return (
                  <div
                    key={c}
                    className="flex min-w-[86px] flex-col rounded-xl border px-2.5 py-1.5"
                    style={{ borderColor: "var(--border)", background: "var(--surface-2)" }}
                  >
                    <span className="text-[10px] font-bold" style={{ color: "var(--muted)" }}>
                      {c}
                    </span>
                    <span className="text-xs font-bold tabular-nums">{r ? fmtNumber(r, r !== 0 && Math.abs(r) < 0.1 ? 5 : Math.abs(r) < 100 ? 2 : 0) : "-"}</span>
                  </div>
                );
              })}
          </div>
        </div>
      )}
    </section>
  );
}
