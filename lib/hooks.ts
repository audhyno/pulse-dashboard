"use client";

import { useEffect, useRef, useState } from "react";

export function useTheme() {
  const [light, setLight] = useState(false);

  useEffect(() => {
    setLight(document.documentElement.classList.contains("light"));
  }, []);

  const toggle = () => {
    setLight((prev) => {
      const next = !prev;
      document.documentElement.classList.toggle("light", next);
      try {
        localStorage.setItem("pulse-theme", next ? "light" : "dark");
      } catch {
        /* private mode */
      }
      return next;
    });
  };

  return { light, toggle };
}

export function useRefresh(intervalMs: number, fn: () => void, enabled = true) {
  const ref = useRef(fn);
  ref.current = fn;
  useEffect(() => {
    if (!enabled) return;
    const id = setInterval(() => ref.current(), intervalMs);
    return () => clearInterval(id);
  }, [intervalMs, enabled]);
}
