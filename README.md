# Pulse — Dashboard API Publik

Dashboard data live dalam satu layar: **cuaca, kurs, crypto, dan gempa bumi**. Semua data dari API publik terbuka, tanpa API key, tanpa login.

## Fitur

- **Cuaca** (Open-Meteo): prakiraan per jam + 7 hari, kelembapan, angin, tekanan, sunrise/sunset, geolokasi, 8 kota preset.
- **Kurs Mata Uang** (Frankfurter/ECB): konversi realtime, swap, grafik riwayat 30 hari, 16 mata uang.
- **Crypto** (CoinGecko): 12 koin teratas, toggle USD/IDR/EUR, sparkline 7 hari, global market cap, dominasi BTC, sort, **watchlist** tersimpan di localStorage.
- **Gempa Bumi** (USGS): M≥2.5 24 jam / 7 hari, filter Indonesia/Asia/Dunia, slider magnitudo minimum, badge potensi tsunami, link detail USGS.
- Auto-refresh per panel, dark/light mode, responsif, glassmorphism, dukungan `prefers-reduced-motion`.

## Jalankan lokal

```bash
npm install
npm run dev
```

Buka http://localhost:3000

## Deploy ke Vercel

1. Push ke GitHub (lihat bawah).
2. Buka vercel.com → **Add New → Project** → import repo ini.
3. Framework auto-detect: **Next.js**. Tanpa env var. Klik **Deploy**.

Atau via CLI:

```bash
npx vercel --prod
```

## API routes (server-side proxy, ada cache)

| Route | Sumber |
|-------|--------|
| `/api/weather?lat=&lon=&name=` | Open-Meteo |
| `/api/fx?base=USD&quote=IDR` | Frankfurter (ECB) |
| `/api/crypto?vs=usd` | CoinGecko |
| `/api/quake?range=day\|week` | USGS GeoJSON |

## Stack

Next.js 16 (App Router) · React 19 · Tailwind CSS v4 · TypeScript · lucide-react
