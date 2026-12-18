export type WeatherInfo = { label: string; icon: string };

const WMO: Record<number, WeatherInfo> = {
  0: { label: "Cerah", icon: "☀️" },
  1: { label: "Sebagian cerah", icon: "🌤️" },
  2: { label: "Berawan", icon: "⛅" },
  3: { label: "Mendung", icon: "☁️" },
  45: { label: "Berkabut", icon: "🌫️" },
  48: { label: "Kabut beku", icon: "🌫️" },
  51: { label: "Gerimis ringan", icon: "🌦️" },
  53: { label: "Gerimis", icon: "🌦️" },
  55: { label: "Gerimis lebat", icon: "🌧️" },
  56: { label: "Gerimis beku", icon: "🌧️" },
  57: { label: "Gerimis beku lebat", icon: "🌧️" },
  61: { label: "Hujan ringan", icon: "🌦️" },
  63: { label: "Hujan sedang", icon: "🌧️" },
  65: { label: "Hujan lebat", icon: "🌧️" },
  66: { label: "Hujan beku", icon: "🌧️" },
  67: { label: "Hujan beku lebat", icon: "🌧️" },
  71: { label: "Salju ringan", icon: "🌨️" },
  73: { label: "Salju sedang", icon: "🌨️" },
  75: { label: "Salju lebat", icon: "❄️" },
  77: { label: "Butiran salju", icon: "❄️" },
  80: { label: "Hujan lokal", icon: "🌦️" },
  81: { label: "Hujan lokal lebat", icon: "🌧️" },
  82: { label: "Hujan lokal sangat lebat", icon: "⛈️" },
  85: { label: "Hujan salju", icon: "🌨️" },
  86: { label: "Hujan salju lebat", icon: "❄️" },
  95: { label: "Badai petir", icon: "⛈️" },
  96: { label: "Badai petir + es", icon: "⛈️" },
  99: { label: "Badai petir hebat", icon: "⛈️" },
};

export function weatherInfo(code: number): WeatherInfo {
  return WMO[code] ?? { label: "Tidak diketahui", icon: "🌡️" };
}

export const CITIES: { name: string; lat: number; lon: number }[] = [
  { name: "Jakarta", lat: -6.2088, lon: 106.8456 },
  { name: "Bandung", lat: -6.9175, lon: 107.6191 },
  { name: "Surabaya", lat: -7.2575, lon: 112.7521 },
  { name: "Medan", lat: 3.5952, lon: 98.6722 },
  { name: "Makassar", lat: -5.1477, lon: 119.4327 },
  { name: "Denpasar", lat: -8.65, lon: 115.2167 },
  { name: "Yogyakarta", lat: -7.7956, lon: 110.3695 },
  { name: "Balikpapan", lat: -1.2379, lon: 116.8529 },
];
