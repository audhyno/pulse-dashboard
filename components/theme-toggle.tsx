"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/lib/hooks";

export function ThemeToggle() {
  const { light, toggle } = useTheme();
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={light ? "Ganti ke mode gelap" : "Ganti ke mode terang"}
      className="btn !rounded-full !p-2.5"
    >
      {light ? <Moon size={16} /> : <Sun size={16} />}
    </button>
  );
}
