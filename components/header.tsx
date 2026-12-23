"use client";

import { useEffect, useState } from "react";
import { GitBranch, Radio, Sparkles } from "lucide-react";
import { ThemeToggle } from "./theme-toggle";

export function Header() {
  const [clock, setClock] = useState("");

  useEffect(() => {
    const tick = () =>
      setClock(new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit", second: "2-digit" }));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <header className="sticky top-0 z-40 border-b backdrop-blur-xl" style={{ borderColor: "var(--border)", background: "color-mix(in srgb, var(--bg) 72%, transparent)" }}>
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <span
            className="grid h-9 w-9 place-items-center rounded-xl font-extrabold text-[#04121a]"
            style={{ background: "linear-gradient(135deg,#34f5c5,#38bdf8 55%,#8b5cf6)" }}
            aria-hidden="true"
          >
            <Radio size={18} />
          </span>
          <div>
            <div className="text-sm font-extrabold tracking-tight">
              Pulse<span style={{ color: "var(--mint)", fontWeight: 400 }}>.</span>
            </div>
            <div className="flex items-center gap-1.5 text-[10px]" style={{ color: "var(--muted)" }}>
              <span className="pulse-dot" />
              data live · tanpa API key
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="chip hidden font-mono tabular-nums sm:inline-flex" aria-label="Waktu sekarang">
            {clock}
          </span>
          <a
            href="https://github.com"
            target="_blank"
            rel="noopener noreferrer"
            className="btn !rounded-full !p-2.5 max-sm:hidden"
            aria-label="Repositori GitHub"
            title="GitHub"
          >
            <GitBranch size={16} />
          </a>
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}

export function Hero() {
  return (
    <section className="mx-auto max-w-7xl px-4 pb-2 pt-10 sm:px-6 sm:pt-14">
      <div className="chip rise">
        <Sparkles size={12} /> 4 sumber API publik · realtime
      </div>
      <h1 className="mt-4 max-w-2xl text-4xl font-extrabold leading-[1.05] tracking-tighter sm:text-5xl">
        Dunia dalam <span className="text-gradient">satu layar.</span>
      </h1>
      <p className="mt-3 max-w-xl text-sm leading-relaxed sm:text-base" style={{ color: "var(--muted)" }}>
        Cuaca, kurs, crypto, dan gempa bumi — semua data live dari API publik terbuka, tanpa daftar, tanpa API key.
      </p>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="mx-auto max-w-7xl px-4 pb-10 pt-4 sm:px-6">
      <div className="flex flex-col items-center justify-between gap-3 border-t pt-6 text-[11px] sm:flex-row" style={{ borderColor: "var(--border)", color: "var(--faint)" }}>
        <span>
          Data: <span style={{ color: "var(--muted)" }}>Open-Meteo · Frankfurter/ECB · CoinGecko · USGS</span>
        </span>
        <span>
          Dibuat oleh{" "}
          <a href="https://audhyno.vercel.app" className="underline underline-offset-2" target="_blank" rel="noopener" style={{ color: "var(--muted)" }}>
            Dude Audhyno Danarto
          </a>
        </span>
        <span>API publik tanpa key · auto-refresh per panel</span>
      </div>
    </footer>
  );
}
