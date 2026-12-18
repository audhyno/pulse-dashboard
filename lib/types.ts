export type WeatherData = {
  location: { name: string; country: string; lat: number; lon: number };
  current: {
    time: string;
    temperature: number;
    apparent: number;
    humidity: number;
    precipitation: number;
    weatherCode: number;
    isDay: boolean;
    windSpeed: number;
    windDir: number;
    pressure: number;
  };
  hourly: { time: string; temperature: number; rainChance: number; weatherCode: number }[];
  daily: {
    date: string;
    weatherCode: number;
    max: number;
    min: number;
    rainChance: number;
    sunrise: string;
    sunset: string;
  }[];
};

export type Coin = {
  id: string;
  symbol: string;
  name: string;
  image: string;
  price: number;
  change24h: number | null;
  change7d: number | null;
  marketCap: number;
  volume: number;
  sparkline: number[];
};

export type CryptoData = {
  vs: string;
  coins: Coin[];
  global: {
    marketCap: number;
    volume: number;
    btcDominance: number;
    marketCapChange: number;
  } | null;
};

export type FxData = {
  base: string;
  date: string;
  rates: Record<string, number>;
  series: { date: string; value: number }[];
  seriesCurrency: string;
};

export type Quake = {
  id: string;
  magnitude: number;
  place: string;
  time: number;
  depth: number;
  tsunami: boolean;
  url: string;
  lat: number;
  lon: number;
};

export type QuakeData = {
  updated: number;
  quakes: Quake[];
};
