"use client";

import { useMemo } from "react";

export function Sparkline({
  data,
  width = 96,
  height = 32,
  positive,
  strokeWidth = 1.5,
}: {
  data: number[];
  width?: number;
  height?: number;
  positive: boolean;
  strokeWidth?: number;
}) {
  const path = useMemo(() => {
    if (!data || data.length < 2) return null;
    const min = Math.min(...data);
    const max = Math.max(...data);
    const span = max - min || 1;
    const step = width / (data.length - 1);
    return data
      .map((v, i) => {
        const x = i * step;
        const y = height - 2 - ((v - min) / span) * (height - 4);
        return `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(" ");
  }, [data, width, height]);

  if (!path) return <div style={{ width, height }} />;

  const color = positive ? "#34f5c5" : "#fb7185";
  const id = `spark-${positive ? "up" : "dn"}`;

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} aria-hidden="true" style={{ overflow: "visible" }}>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.35" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={`${path} L${width},${height} L0,${height} Z`} fill={`url(#${id})`} stroke="none" />
      <path d={path} fill="none" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function AreaChart({
  data,
  height = 180,
  positive = true,
  valueFormat,
}: {
  data: { date: string; value: number }[];
  height?: number;
  positive?: boolean;
  valueFormat?: (v: number) => string;
}) {
  const W = 600;
  const H = height;
  const pad = 8;

  const { line, area, points, min, max } = useMemo(() => {
    if (data.length < 2) return { line: "", area: "", points: [] as { x: number; y: number }[], min: 0, max: 0 };
    const values = data.map((d) => d.value);
    const min = Math.min(...values);
    const max = Math.max(...values);
    const span = max - min || 1;
    const step = (W - pad * 2) / (data.length - 1);
    const points = data.map((d, i) => ({
      x: pad + i * step,
      y: H - 22 - ((d.value - min) / span) * (H - 44),
    }));
    const line = points.map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
    const area = `${line} L${W - pad},${H - 6} L${pad},${H - 6} Z`;
    return { line, area, points, min, max };
  }, [data, H]);

  if (data.length < 2) {
    return (
      <div className="flex h-32 items-center justify-center text-xs" style={{ color: "var(--faint)" }}>
        Data historis belum tersedia
      </div>
    );
  }

  const color = positive ? "#34f5c5" : "#fb7185";
  const gid = "area-grad";
  const mid = points[Math.floor(points.length / 2)];

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" style={{ height }} role="img" aria-label="Grafik riwayat">
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.3" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      {[0.25, 0.5, 0.75].map((t) => (
        <line key={t} x1={pad} x2={W - pad} y1={pad + t * (H - 44)} y2={pad + t * (H - 44)} stroke="var(--border)" strokeDasharray="3 6" strokeWidth="1" />
      ))}
      <path d={area} fill={`url(#${gid})`} />
      <path d={line} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={mid.x} cy={mid.y} r="3.5" fill={color} stroke="var(--bg)" strokeWidth="2" />
      <text x={pad} y={H - 4} fontSize="10" fill="var(--faint)" fontFamily="var(--font-mono)">
        {valueFormat ? valueFormat(min) : min.toFixed(2)}
      </text>
      <text x={W - pad} y={H - 4} fontSize="10" fill="var(--faint)" textAnchor="end" fontFamily="var(--font-mono)">
        {valueFormat ? valueFormat(max) : max.toFixed(2)}
      </text>
    </svg>
  );
}
