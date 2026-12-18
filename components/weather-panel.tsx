"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { LocateFixed, MapPin, RefreshCw, Droplets, Wind, Gauge, Sunrise, Sunset } from "lucide-react";
import type { WeatherData } from "@/lib/types";
import { CITIES, weatherInfo } from "@/lib/wmo";
import { compass, dayLabel, localTime } from "@/lib/format";
import { ErrorState, Loading } from "./states";
import { useRefresh } from "@/lib/hooks";

type Target = { name: string; lat: number; lon: number };

export function WeatherPanel() {
  const [target, setTarget] = useState<Target>(CITIES[0]);
  const [data, setData] = useState<WeatherData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [geoBusy, setGeoBusy] = useState(false);

  const load = useCallback(async (t: Target) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(
        `/api/weather?lat=${t.lat.toFixed(4)}&lon=${t.lon.toFixed(4)}&name=${encodeURIComponent(t.name)}`,
        { cache: "no-store" }
      );
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Gagal ambil cuaca");
      setData(json as WeatherData);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal ambil cuaca");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load(target);
  }, [target, load]);

  useRefresh(600_000, () => load(target));

  const locate = () => {
    if (!("geolocation" in navigator)) {
      setError("Browser tidak mendukung geolokasi");
      return;
    }
    setGeoBusy(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGeoBusy(false);
        setTarget({ name: "Lokasi saya", lat: pos.coords.latitude, lon: pos.coords.longitude });
      },
      () => {
        setGeoBusy(false);
        setError("Izin lokasi ditolak. Pilih kota manual.");
      },
      { timeout: 8000 }
    );
  };

  const hourNow = useMemo(() => {
    if (!data) return 0;
    return new Date().getHours();
  }, [data]);

  const info = data ? weatherInfo(data.current.weatherCode) : null;

  return (
    <section className="card p-5 sm:p-6 rise" aria-label="Cuaca">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="grid h-8 w-8 place-items-center rounded-xl bg-emerald-400/15 text-emerald-300">
            <MapPin size={16} />
          </span>
          <div>
            <h2 className="text-sm font-bold tracking-tight">Cuaca</h2>
            <p className="text-[11px]" style={{ color: "var(--muted)" }}>
              {data ? `${data.location.name}${data.location.country ? `, ${data.location.country}` : ""}` : "Open-Meteo"}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <select
            className="select !w-auto !py-1.5 text-xs"
            value={CITIES.some((c) => c.name === target.name) ? target.name : ""}
            onChange={(e) => {
              const c = CITIES.find((x) => x.name === e.target.value);
              if (c) setTarget(c);
            }}
            aria-label="Pilih kota"
          >
            {!CITIES.some((c) => c.name === target.name) && <option value="">{target.name}</option>}
            {CITIES.map((c) => (
              <option key={c.name} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>
          <button type="button" className="btn !px-2.5 !py-1.5" onClick={locate} aria-label="Pakai lokasi saya" title="Pakai lokasi saya">
            <LocateFixed size={14} className={geoBusy ? "spin" : ""} />
          </button>
          <button type="button" className="btn !px-2.5 !py-1.5" onClick={() => load(target)} aria-label="Muat ulang cuaca" title="Muat ulang">
            <RefreshCw size={14} className={loading ? "spin" : ""} />
          </button>
        </div>
      </header>

      {error && !data && <ErrorState message={error} onRetry={() => load(target)} />}
      {error && data && (
        <p className="mt-3 text-xs text-rose-400" role="status">
          {error}
        </p>
      )}
      {!data && !error && <Loading label="Mengambil data cuaca..." />}

      {data && (
        <>
          <div className="mt-5 flex items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="text-5xl leading-none" aria-hidden="true">
                {info?.icon}
              </div>
              <div>
                <div className="text-5xl font-extrabold tracking-tighter tabular-nums">
                  {Math.round(data.current.temperature)}°
                </div>
                <div className="mt-1 text-sm font-semibold">{info?.label}</div>
                <div className="text-xs" style={{ color: "var(--muted)" }}>
                  Terasa {Math.round(data.current.apparent)}° · {data.current.isDay ? "Siang" : "Malam"}
                </div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <Metric icon={<Droplets size={13} />} label="Lembap" value={`${Math.round(data.current.humidity)}%`} />
              <Metric icon={<Wind size={13} />} label="Angin" value={`${Math.round(data.current.windSpeed)} km/j ${compass(data.current.windDir)}`} />
              <Metric icon={<Gauge size={13} />} label="Tekanan" value={`${Math.round(data.current.pressure)} hPa`} />
              <Metric
                icon={<Sunrise size={13} />}
                label="Matahari"
                value={`${localTime(data.daily[0]?.sunrise ?? "")} / ${localTime(data.daily[0]?.sunset ?? "")}`}
              />
            </div>
          </div>

          <div className="no-scrollbar mt-5 flex gap-2 overflow-x-auto pb-1">
            {data.hourly.slice(0, 12).map((h, i) => {
              const hi = weatherInfo(h.weatherCode);
              const active = h.time.slice(0, 10) === data.current.time.slice(0, 10) && new Date(h.time).getHours() === hourNow;
              return (
                <div
                  key={h.time}
                  className="flex min-w-[62px] flex-col items-center gap-1 rounded-2xl border px-2.5 py-2.5 text-center"
                  style={{
                    borderColor: active ? "rgba(52,245,197,0.5)" : "var(--border)",
                    background: active ? "rgba(52,245,197,0.1)" : "var(--surface-2)",
                  }}
                >
                  <span className="text-[10px] font-semibold" style={{ color: "var(--muted)" }}>
                    {i === 0 ? "Sekarang" : localTime(h.time)}
                  </span>
                  <span className="text-lg" aria-hidden="true">
                    {hi.icon}
                  </span>
                  <span className="text-xs font-bold tabular-nums">{Math.round(h.temperature)}°</span>
                  <span className="text-[10px] text-sky-400 tabular-nums">{Math.round(h.rainChance)}%</span>
                </div>
              );
            })}
          </div>

          <div className="mt-4 grid grid-cols-7 gap-1.5">
            {data.daily.slice(0, 7).map((d, i) => {
              const di = weatherInfo(d.weatherCode);
              return (
                <div
                  key={d.date}
                  className="flex flex-col items-center gap-1 rounded-xl border py-2 text-center"
                  style={{ borderColor: i === 0 ? "rgba(139,92,246,0.45)" : "var(--border)", background: "var(--surface-2)" }}
                  title={`${di.label} · hujan ${Math.round(d.rainChance)}%`}
                >
                  <span className="text-[10px] font-semibold" style={{ color: "var(--muted)" }}>
                    {dayLabel(d.date, i)}
                  </span>
                  <span className="text-base" aria-hidden="true">
                    {di.icon}
                  </span>
                  <span className="text-[10px] font-bold tabular-nums">
                    {Math.round(d.max)}°<span style={{ color: "var(--faint)" }}> / {Math.round(d.min)}°</span>
                  </span>
                </div>
              );
            })}
          </div>
          <p className="mt-3 flex items-center gap-1 text-[10px]" style={{ color: "var(--faint)" }}>
            <Sunset size={11} /> Zona waktu lokal · auto-refresh 10 menit
          </p>
        </>
      )}
    </section>
  );
}

function Metric({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="rounded-xl border px-2.5 py-2" style={{ borderColor: "var(--border)", background: "var(--surface-2)" }}>
      <div className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wide" style={{ color: "var(--faint)" }}>
        {icon}
        {label}
      </div>
      <div className="mt-0.5 text-xs font-bold tabular-nums">{value}</div>
    </div>
  );
}
