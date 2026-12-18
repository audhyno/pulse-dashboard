"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Activity, ExternalLink, RefreshCw, Waves } from "lucide-react";
import type { QuakeData, Quake } from "@/lib/types";
import { timeAgo } from "@/lib/format";
import { ErrorState, Loading } from "./states";
import { useRefresh } from "@/lib/hooks";

const REGIONS = [
  { key: "id", label: "Indonesia", test: /Indonesia|Sumatra|Java|Jawa|Sulawesi|Borneo|Kalimantan|Molucca|Maluku|Halmahera|Timor|Papua|Banda|Flores|Sumbawa|Bali|Lombok|Nias|Mentawai|Enggano/i },
  { key: "asia", label: "Asia", test: /Japan|Philippines|China|Taiwan|India|Nepal|Myanmar|Thailand|Vietnam|Pakistan|Afghanistan|Bangladesh|Iran|Turkey|Türkiye|Indonesia|Sumatra|Java|Jawa|Sulawesi|Papua|Molucca|Maluku/i },
];

function magColor(m: number): string {
  if (m >= 6) return "#fb7185";
  if (m >= 5) return "#fbbf24";
  if (m >= 4) return "#38bdf8";
  return "#34f5c5";
}

function magBg(m: number): string {
  if (m >= 6) return "rgba(251,113,133,0.15)";
  if (m >= 5) return "rgba(251,191,36,0.15)";
  if (m >= 4) return "rgba(56,189,248,0.15)";
  return "rgba(52,245,197,0.12)";
}

export function QuakePanel() {
  const [range, setRange] = useState<"day" | "week">("day");
  const [region, setRegion] = useState<"all" | "id" | "asia">("id");
  const [minMag, setMinMag] = useState(0);
  const [data, setData] = useState<QuakeData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async (r: "day" | "week") => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/quake?range=${r}`, { cache: "no-store" });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Gagal ambil gempa");
      setData(json as QuakeData);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal ambil gempa");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load(range);
  }, [range, load]);

  useRefresh(300_000, () => load(range));

  const filtered = useMemo(() => {
    if (!data) return [];
    const r = REGIONS.find((x) => x.key === region);
    return data.quakes.filter((q) => {
      if (q.magnitude < minMag) return false;
      if (r && !r.test.test(q.place)) return false;
      return true;
    });
  }, [data, region, minMag]);

  const strongest = useMemo(() => {
    if (!filtered.length) return null;
    return filtered.reduce((a, b) => (b.magnitude > a.magnitude ? b : a));
  }, [filtered]);

  return (
    <section className="card p-5 sm:p-6 rise" aria-label="Gempa bumi">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="grid h-8 w-8 place-items-center rounded-xl bg-rose-400/15 text-rose-300">
            <Activity size={16} />
          </span>
          <div>
            <h2 className="text-sm font-bold tracking-tight">Gempa Bumi</h2>
            <p className="text-[11px]" style={{ color: "var(--muted)" }}>
              USGS · M≥2.5 {range === "day" ? "24 jam" : "7 hari"} terakhir
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex rounded-xl border p-0.5" style={{ borderColor: "var(--border)", background: "var(--surface-2)" }}>
            {(["day", "week"] as const).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRange(r)}
                className="rounded-lg px-2.5 py-1 text-[11px] font-bold transition"
                style={range === r ? { background: "linear-gradient(135deg,#fb7185,#f472b6)", color: "#1a0410" } : { color: "var(--muted)" }}
              >
                {r === "day" ? "24j" : "7h"}
              </button>
            ))}
          </div>
          <button type="button" className="btn !px-2.5 !py-1.5" onClick={() => load(range)} aria-label="Muat ulang gempa">
            <RefreshCw size={14} className={loading ? "spin" : ""} />
          </button>
        </div>
      </header>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <div className="flex rounded-xl border p-0.5" style={{ borderColor: "var(--border)", background: "var(--surface-2)" }}>
          {(
            [
              ["all", "Dunia"],
              ["id", "Indonesia"],
              ["asia", "Asia"],
            ] as const
          ).map(([k, label]) => (
            <button
              key={k}
              type="button"
              onClick={() => setRegion(k)}
              className="rounded-lg px-2.5 py-1 text-[11px] font-semibold transition"
              style={region === k ? { background: "var(--surface-2)", color: "var(--text)" } : { color: "var(--muted)" }}
            >
              {label}
            </button>
          ))}
        </div>
        <label className="flex items-center gap-2 text-[11px]" style={{ color: "var(--muted)" }}>
          Min M
          <input
            type="range"
            min={0}
            max={6}
            step={0.5}
            value={minMag}
            onChange={(e) => setMinMag(Number(e.target.value))}
            className="w-24 accent-rose-400"
            aria-label="Magnitudo minimum"
          />
          <span className="w-6 font-mono font-bold" style={{ color: "var(--text)" }}>
            {minMag.toFixed(1)}
          </span>
        </label>
        <span className="chip">{filtered.length} kejadian</span>
      </div>

      {error && !data && <ErrorState message={error} onRetry={() => load(range)} />}
      {!data && !error && <Loading label="Mengambil data gempa..." />}

      {strongest && (
        <div className="mt-4 rounded-2xl border p-4" style={{ borderColor: "rgba(251,113,133,0.3)", background: "rgba(251,113,133,0.06)" }}>
          <div className="flex items-center justify-between gap-3">
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider" style={{ color: "var(--faint)" }}>
                Terkuat di filter ini
              </div>
              <div className="mt-0.5 text-sm font-bold">
                M {strongest.magnitude.toFixed(1)} · {strongest.place}
              </div>
              <div className="text-[11px]" style={{ color: "var(--muted)" }}>
                {timeAgo(strongest.time)} · kedalaman {strongest.depth.toFixed(0)} km
              </div>
            </div>
            <div
              className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl text-lg font-extrabold tabular-nums"
              style={{ background: magBg(strongest.magnitude), color: magColor(strongest.magnitude) }}
            >
              {strongest.magnitude.toFixed(1)}
            </div>
          </div>
        </div>
      )}

      {data && filtered.length === 0 && (
        <p className="py-8 text-center text-sm" style={{ color: "var(--muted)" }}>
          Tidak ada gempa yang cocok dengan filter.
        </p>
      )}

      {data && (
        <ul className="mt-2 max-h-[420px] space-y-1.5 overflow-y-auto pr-1" style={{ scrollbarWidth: "thin" }}>
          {filtered.slice(0, 40).map((q) => (
            <QuakeRow key={q.id} quake={q} />
          ))}
        </ul>
      )}
    </section>
  );
}

function QuakeRow({ quake }: { quake: Quake }) {
  return (
    <li
      className="flex items-center gap-3 rounded-xl border px-3 py-2.5 transition hover:translate-x-0.5"
      style={{ borderColor: "var(--border)", background: "var(--surface-2)" }}
    >
      <div
        className="grid h-10 w-10 shrink-0 place-items-center rounded-xl text-sm font-extrabold tabular-nums"
        style={{ background: magBg(quake.magnitude), color: magColor(quake.magnitude) }}
      >
        {quake.magnitude.toFixed(1)}
      </div>
      <div className="min-w-0 flex-1">
        <div className="truncate text-xs font-semibold">{quake.place}</div>
        <div className="flex items-center gap-2 text-[10px]" style={{ color: "var(--muted)" }}>
          <span>{timeAgo(quake.time)}</span>
          <span>· {quake.depth.toFixed(0)} km</span>
          {quake.tsunami && (
            <span className="inline-flex items-center gap-0.5 font-bold text-sky-400">
              <Waves size={10} /> potensi tsunami
            </span>
          )}
        </div>
      </div>
      <a
        href={quake.url}
        target="_blank"
        rel="noopener noreferrer"
        className="shrink-0 p-1.5"
        style={{ color: "var(--faint)" }}
        aria-label="Buka detail di USGS"
        title="Detail di USGS"
      >
        <ExternalLink size={13} />
      </a>
    </li>
  );
}
