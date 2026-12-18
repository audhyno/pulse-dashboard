import { NextRequest, NextResponse } from "next/server";
import type { Quake, QuakeData } from "@/lib/types";

export const revalidate = 300;

const FEEDS = {
  day: "https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/2.5_day.geojson",
  week: "https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/2.5_week.geojson",
} as const;

type UsgsFeature = {
  id?: string;
  properties?: {
    mag?: number;
    place?: string;
    time?: number;
    tsunami?: number;
    url?: string;
  };
  geometry?: { coordinates?: number[] };
};

export async function GET(req: NextRequest) {
  const range = req.nextUrl.searchParams.get("range") === "week" ? "week" : "day";
  try {
    const res = await fetch(FEEDS[range], { next: { revalidate: 300 } });
    if (!res.ok) throw new Error(`usgs ${res.status}`);
    const j = await res.json();
    const features: UsgsFeature[] = j.features ?? [];

    const quakes: Quake[] = features
      .map((f) => {
        const c = f.geometry?.coordinates ?? [];
        return {
          id: f.id ?? `${f.properties?.time ?? 0}`,
          magnitude: typeof f.properties?.mag === "number" ? f.properties.mag : 0,
          place: f.properties?.place ?? "Lokasi tidak diketahui",
          time: f.properties?.time ?? 0,
          depth: typeof c[2] === "number" ? c[2] : 0,
          tsunami: Boolean(f.properties?.tsunami),
          url: f.properties?.url ?? "https://earthquake.usgs.gov/",
          lon: typeof c[0] === "number" ? c[0] : 0,
          lat: typeof c[1] === "number" ? c[1] : 0,
        };
      })
      .filter((q) => q.magnitude > 0)
      .sort((a, b) => b.time - a.time);

    const data: QuakeData = { updated: j.metadata?.generated ?? Date.now(), quakes };
    return NextResponse.json(data);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal ambil data gempa" },
      { status: 502 }
    );
  }
}
