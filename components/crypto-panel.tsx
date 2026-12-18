"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { ArrowDownRight, ArrowUpRight, Bitcoin, RefreshCw, Star } from "lucide-react";
import type { CryptoData, Coin } from "@/lib/types";
import { fmtCompact, fmtPercent, fmtPrice } from "@/lib/format";
import { ErrorState, Loading } from "./states";
import { Sparkline } from "./charts";
import { useRefresh } from "@/lib/hooks";

const VS = ["usd", "idr", "eur"] as const;
type Vs = (typeof VS)[number];

const WATCH_KEY = "pulse-watchlist";

export function CryptoPanel() {
  const [vs, setVs] = useState<Vs>("usd");
  const [data, setData] = useState<CryptoData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [watch, setWatch] = useState<string[]>([]);
  const [sort, setSort] = useState<"cap" | "gain" | "loss">("cap");

  useEffect(() => {
    try {
      const raw = localStorage.getItem(WATCH_KEY);
      if (raw) setWatch(JSON.parse(raw));
    } catch {
      /* ignore */
    }
  }, []);

  const toggleWatch = (id: string) => {
    setWatch((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      try {
        localStorage.setItem(WATCH_KEY, JSON.stringify(next));
      } catch {
        /* ignore */
      }
      return next;
    });
  };

  const load = useCallback(async (v: Vs) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/crypto?vs=${v}`, { cache: "no-store" });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Gagal ambil crypto");
      setData(json as CryptoData);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal ambil crypto");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load(vs);
  }, [vs, load]);

  useRefresh(120_000, () => load(vs));

  const currency = vs.toUpperCase();
  const coins = useMemo(() => {
    const list = [...(data?.coins ?? [])];
    if (sort === "gain") list.sort((a, b) => (b.change24h ?? -999) - (a.change24h ?? -999));
    if (sort === "loss") list.sort((a, b) => (a.change24h ?? 999) - (b.change24h ?? 999));
    return list;
  }, [data, sort]);

  const pinned = coins.filter((c) => watch.includes(c.id));

  return (
    <section className="card p-5 sm:p-6 rise" aria-label="Crypto">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="grid h-8 w-8 place-items-center rounded-xl bg-amber-400/15 text-amber-300">
            <Bitcoin size={16} />
          </span>
          <div>
            <h2 className="text-sm font-bold tracking-tight">Crypto</h2>
            <p className="text-[11px]" style={{ color: "var(--muted)" }}>
              CoinGecko · 12 koin teratas
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex rounded-xl border p-0.5" style={{ borderColor: "var(--border)", background: "var(--surface-2)" }}>
            {VS.map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => setVs(v)}
                className="rounded-lg px-2.5 py-1 text-[11px] font-bold uppercase transition"
                style={
                  vs === v
                    ? { background: "linear-gradient(135deg,#34f5c5,#38bdf8)", color: "#04121a" }
                    : { color: "var(--muted)" }
                }
                aria-pressed={vs === v}
              >
                {v}
              </button>
            ))}
          </div>
          <button type="button" className="btn !px-2.5 !py-1.5" onClick={() => load(vs)} aria-label="Muat ulang crypto">
            <RefreshCw size={14} className={loading ? "spin" : ""} />
          </button>
        </div>
      </header>

      {data?.global && (
        <div className="mt-4 grid grid-cols-3 gap-2">
          <Stat label="Kap. Global" value={fmtCompact(data.global.marketCap)} />
          <Stat label="Volume 24j" value={fmtCompact(data.global.volume)} />
          <Stat label="Dominasi BTC" value={`${data.global.btcDominance.toFixed(1)}%`} />
        </div>
      )}

      {pinned.length > 0 && (
        <div className="mt-4">
          <div className="mb-1.5 flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider" style={{ color: "var(--faint)" }}>
            <Star size={11} /> Watchlist
          </div>
          <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
            {pinned.map((c) => (
              <PinnedCard key={c.id} coin={c} currency={currency} onRemove={() => toggleWatch(c.id)} />
            ))}
          </div>
        </div>
      )}

      <div className="mt-4 flex items-center gap-1 text-[11px]">
        <span style={{ color: "var(--faint)" }}>Urut:</span>
        {(
          [
            ["cap", "Kapitalisasi"],
            ["gain", "Naik"],
            ["loss", "Turun"],
          ] as const
        ).map(([k, label]) => (
          <button
            key={k}
            type="button"
            onClick={() => setSort(k)}
            className="rounded-lg px-2 py-1 font-semibold transition"
            style={sort === k ? { background: "var(--surface-2)", color: "var(--text)" } : { color: "var(--muted)" }}
          >
            {label}
          </button>
        ))}
      </div>

      {error && !data && <ErrorState message={error} onRetry={() => load(vs)} />}
      {!data && !error && <Loading label="Mengambil data crypto..." />}

      {data && (
        <div className="mt-2 divide-y" style={{ borderColor: "var(--border)" }}>
          {coins.map((c) => (
            <CoinRow key={c.id} coin={c} currency={currency} watched={watch.includes(c.id)} onToggle={() => toggleWatch(c.id)} />
          ))}
        </div>
      )}
    </section>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border px-2.5 py-2" style={{ borderColor: "var(--border)", background: "var(--surface-2)" }}>
      <div className="text-[10px] font-semibold uppercase tracking-wide" style={{ color: "var(--faint)" }}>
        {label}
      </div>
      <div className="mt-0.5 text-sm font-bold tabular-nums">{value}</div>
    </div>
  );
}

function PinnedCard({ coin, currency, onRemove }: { coin: Coin; currency: string; onRemove: () => void }) {
  const up = (coin.change24h ?? 0) >= 0;
  return (
    <div className="flex min-w-[150px] items-center gap-2 rounded-2xl border p-2.5" style={{ borderColor: "var(--border)", background: "var(--surface-2)" }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={coin.image} alt="" width={22} height={22} className="rounded-full" />
      <div className="min-w-0 flex-1">
        <div className="text-[11px] font-bold">{coin.symbol}</div>
        <div className="text-[11px] font-semibold tabular-nums" style={{ color: up ? "#34f5c5" : "#fb7185" }}>
          {fmtPercent(coin.change24h)}
        </div>
      </div>
      <button type="button" onClick={onRemove} aria-label={`Hapus ${coin.symbol} dari watchlist`} className="text-amber-300">
        <Star size={14} fill="currentColor" />
      </button>
    </div>
  );
}

function CoinRow({ coin, currency, watched, onToggle }: { coin: Coin; currency: string; watched: boolean; onToggle: () => void }) {
  const up = (coin.change24h ?? 0) >= 0;
  return (
    <div className="flex items-center gap-3 py-2.5">
      <button
        type="button"
        onClick={onToggle}
        aria-label={watched ? `Hapus ${coin.symbol} dari watchlist` : `Tambah ${coin.symbol} ke watchlist`}
        aria-pressed={watched}
        className="shrink-0"
        style={{ color: watched ? "#fbbf24" : "var(--faint)" }}
      >
        <Star size={14} fill={watched ? "currentColor" : "none"} />
      </button>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={coin.image} alt="" width={26} height={26} className="rounded-full" loading="lazy" />
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5">
          <span className="text-xs font-bold">{coin.name}</span>
          <span className="text-[10px] font-semibold" style={{ color: "var(--faint)" }}>
            {coin.symbol}
          </span>
        </div>
        <div className="text-[10px] tabular-nums" style={{ color: "var(--muted)" }}>
          {fmtCompact(coin.marketCap)} · 7h {fmtPercent(coin.change7d)}
        </div>
      </div>
      <Sparkline data={coin.sparkline.length > 6 ? coin.sparkline : []} positive={up} width={72} height={28} />
      <div className="w-[120px] text-right">
        <div className="text-xs font-bold tabular-nums">{fmtPrice(coin.price, currency)}</div>
        <div className="flex items-center justify-end gap-0.5 text-[11px] font-semibold tabular-nums" style={{ color: up ? "#34f5c5" : "#fb7185" }}>
          {up ? <ArrowUpRight size={11} /> : <ArrowDownRight size={11} />}
          {fmtPercent(coin.change24h)}
        </div>
      </div>
    </div>
  );
}
