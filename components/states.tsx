"use client";

import { RefreshCw } from "lucide-react";

export function Loading({ label = "Memuat data..." }: { label?: string }) {
  return (
    <div className="flex items-center justify-center gap-3 py-14 text-sm" style={{ color: "var(--muted)" }}>
      <RefreshCw size={16} className="spin" />
      <span>{label}</span>
    </div>
  );
}

export function Skeleton({ className = "" }: { className?: string }) {
  return <div className={`shimmer rounded-xl ${className}`} />;
}

export function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="flex flex-col items-center gap-3 py-12 text-center">
      <span className="text-2xl">⚠️</span>
      <p className="text-sm" style={{ color: "var(--muted)" }}>
        {message}
      </p>
      <button type="button" className="btn" onClick={onRetry}>
        Coba lagi
      </button>
    </div>
  );
}
