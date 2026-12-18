import { NextRequest, NextResponse } from "next/server";
import type { WeatherData } from "@/lib/types";

export const revalidate = 600;

function num(v: unknown): number {
  return typeof v === "number" && Number.isFinite(v) ? v : 0;
}

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const lat = Number(sp.get("lat"));
  const lon = Number(sp.get("lon"));
  const name = sp.get("name") ?? "Lokasi";
  if (!Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) {
    return NextResponse.json({ error: "Koordinat tidak valid" }, { status: 400 });
  }

  const url = new URL("https://api.open-meteo.com/v1/forecast");
  url.searchParams.set("latitude", lat.toFixed(4));
  url.searchParams.set("longitude", lon.toFixed(4));
  url.searchParams.set(
    "current",
    "temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,is_day,wind_speed_10m,wind_direction_10m,surface_pressure"
  );
  url.searchParams.set("hourly", "temperature_2m,precipitation_probability,weather_code");
  url.searchParams.set("daily", "weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunrise,sunset");
  url.searchParams.set("timezone", "auto");
  url.searchParams.set("forecast_days", "7");

  try {
    const res = await fetch(url, { next: { revalidate: 600 } });
    if (!res.ok) throw new Error(`open-meteo ${res.status}`);
    const j = await res.json();
    const c = j.current ?? {};
    const h = j.hourly ?? {};
    const d = j.daily ?? {};
    const now = new Date(c.time ?? Date.now()).getTime();

    const hourly = (h.time ?? [])
      .map((t: string, i: number) => ({
        time: t,
        temperature: num(h.temperature_2m?.[i]),
        rainChance: num(h.precipitation_probability?.[i]),
        weatherCode: num(h.weather_code?.[i]),
        ts: new Date(t).getTime(),
      }))
      .filter((x: { ts: number }) => x.ts >= now - 3600_000)
      .slice(0, 24)
      .map(({ ts: _ts, ...rest }: { ts: number }) => rest);

    const daily = (d.time ?? []).map((t: string, i: number) => ({
      date: t,
      weatherCode: num(d.weather_code?.[i]),
      max: num(d.temperature_2m_max?.[i]),
      min: num(d.temperature_2m_min?.[i]),
      rainChance: num(d.precipitation_probability_max?.[i]),
      sunrise: d.sunrise?.[i] ?? "",
      sunset: d.sunset?.[i] ?? "",
    }));

    const data: WeatherData = {
      location: {
        name,
        country: sp.get("country") ?? "",
        lat,
        lon,
      },
      current: {
        time: c.time ?? new Date().toISOString(),
        temperature: num(c.temperature_2m),
        apparent: num(c.apparent_temperature),
        humidity: num(c.relative_humidity_2m),
        precipitation: num(c.precipitation),
        weatherCode: num(c.weather_code),
        isDay: Boolean(c.is_day),
        windSpeed: num(c.wind_speed_10m),
        windDir: num(c.wind_direction_10m),
        pressure: num(c.surface_pressure),
      },
      hourly,
      daily,
    };
    return NextResponse.json(data);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal ambil data cuaca" },
      { status: 502 }
    );
  }
}
