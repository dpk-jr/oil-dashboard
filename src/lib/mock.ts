import { mulberry32 } from "./utils";

export type Timeframe = "1H" | "4H" | "1D" | "1W" | "1M" | "1Y";

export type Candle = {
  t: number; // timestamp ms
  o: number;
  h: number;
  l: number;
  c: number;
  v: number;
};

export type OrderBookRow = { price: number; size: number; total: number };

export type Trade = {
  id: string;
  t: number;
  price: number;
  size: number;
  side: "buy" | "sell";
};

export type NewsItem = {
  id: string;
  title: string;
  source: string;
  publishedAt: string; // ISO
  url: string;
  sentiment: "bullish" | "bearish" | "neutral";
  tag: "OPEC" | "US" | "Geopolitics" | "Inventory" | "Demand" | "Macro";
};

export type TickerAsset = {
  symbol: string;
  name: string;
  price: number;
  change24h: number; // %
};

export type CalendarEvent = {
  time: string; // HH:MM local
  date: string; // YYYY-MM-DD
  country: "US" | "EU" | "CN" | "SA" | "RU" | "GLOBAL";
  title: string;
  impact: "low" | "medium" | "high";
  forecast?: string;
  previous?: string;
};

/* ------------------------- Price + Volume series ------------------------- */

const POINTS: Record<Timeframe, number> = {
  "1H": 60,
  "4H": 96,
  "1D": 96,
  "1W": 84,
  "1M": 60,
  "1Y": 52,
};

const STEP_MS: Record<Timeframe, number> = {
  "1H": 60_000,
  "4H": 5 * 60_000,
  "1D": 15 * 60_000,
  "1W": 2 * 60 * 60_000,
  "1M": 12 * 60 * 60_000,
  "1Y": 7 * 24 * 60 * 60_000,
};

export function generateCandles(
  tf: Timeframe,
  basePrice = 82.45,
  seed = 42
): Candle[] {
  const rnd = mulberry32(seed + tf.charCodeAt(0));
  const n = POINTS[tf];
  const step = STEP_MS[tf];
  const now = Date.now();
  const start = now - n * step;

  let price = basePrice * (0.96 + rnd() * 0.06);
  const out: Candle[] = [];
  for (let i = 0; i < n; i++) {
    const drift = (rnd() - 0.5) * 0.6;
    const vol = 0.25 + rnd() * 0.6;
    const o = price;
    const c = Math.max(30, o + drift * vol);
    const h = Math.max(o, c) + rnd() * vol * 0.5;
    const l = Math.min(o, c) - rnd() * vol * 0.5;
    const v = Math.floor(60_000 + rnd() * 220_000);
    out.push({ t: start + i * step, o, h, l, c, v });
    price = c;
  }
  return out;
}

export const tickerAssets: TickerAsset[] = [
  { symbol: "WTI", name: "WTI Crude", price: 82.45, change24h: 1.24 },
  { symbol: "BRENT", name: "Brent Crude", price: 86.18, change24h: 0.91 },
  { symbol: "NG", name: "Natural Gas", price: 2.31, change24h: -2.12 },
  { symbol: "GAS", name: "RBOB Gasoline", price: 2.58, change24h: 0.42 },
  { symbol: "HO", name: "Heating Oil", price: 2.47, change24h: -0.18 },
  { symbol: "XOM", name: "Exxon Mobil", price: 118.92, change24h: 0.65 },
  { symbol: "CVX", name: "Chevron", price: 162.4, change24h: -0.33 },
  { symbol: "DXY", name: "Dollar Index", price: 104.12, change24h: -0.14 },
  { symbol: "GOLD", name: "Gold", price: 2362.8, change24h: 0.22 },
  { symbol: "SPX", name: "S&P 500", price: 5287.4, change24h: 0.48 },
];

/* ------------------------- Order Book + Trades ------------------------- */

export function generateOrderBook(mid: number, seed = 7) {
  const rnd = mulberry32(seed);
  const bids: OrderBookRow[] = [];
  const asks: OrderBookRow[] = [];
  let bidTotal = 0;
  let askTotal = 0;
  for (let i = 0; i < 14; i++) {
    const bSize = Math.round(40 + rnd() * 900);
    const aSize = Math.round(40 + rnd() * 900);
    bidTotal += bSize;
    askTotal += aSize;
    bids.push({
      price: +(mid - (i + 1) * 0.02 - rnd() * 0.01).toFixed(2),
      size: bSize,
      total: bidTotal,
    });
    asks.push({
      price: +(mid + (i + 1) * 0.02 + rnd() * 0.01).toFixed(2),
      size: aSize,
      total: askTotal,
    });
  }
  return { bids, asks };
}

export function generateTrades(mid: number, seed = 11): Trade[] {
  const rnd = mulberry32(seed);
  const out: Trade[] = [];
  const now = Date.now();
  for (let i = 0; i < 24; i++) {
    const side: "buy" | "sell" = rnd() > 0.5 ? "buy" : "sell";
    const price = +(mid + (rnd() - 0.5) * 0.25).toFixed(2);
    const size = Math.round(5 + rnd() * 420);
    out.push({
      id: `t-${i}`,
      t: now - i * (1500 + rnd() * 4000),
      price,
      size,
      side,
    });
  }
  return out;
}

/* ------------------------- News ------------------------- */

export const newsItems: NewsItem[] = [
  {
    id: "n1",
    title: "OPEC+ signals extension of voluntary output cuts through Q3",
    source: "Reuters",
    publishedAt: new Date(Date.now() - 12 * 60_000).toISOString(),
    url: "#",
    sentiment: "bullish",
    tag: "OPEC",
  },
  {
    id: "n2",
    title: "US crude inventories post surprise build of 3.4M barrels",
    source: "EIA",
    publishedAt: new Date(Date.now() - 55 * 60_000).toISOString(),
    url: "#",
    sentiment: "bearish",
    tag: "Inventory",
  },
  {
    id: "n3",
    title: "Red Sea shipping disruptions push freight premiums higher",
    source: "Bloomberg",
    publishedAt: new Date(Date.now() - 2 * 3600_000).toISOString(),
    url: "#",
    sentiment: "bullish",
    tag: "Geopolitics",
  },
  {
    id: "n4",
    title: "China refinery runs ease as margins tighten on weak diesel demand",
    source: "S&P Global",
    publishedAt: new Date(Date.now() - 4 * 3600_000).toISOString(),
    url: "#",
    sentiment: "bearish",
    tag: "Demand",
  },
  {
    id: "n5",
    title: "Saudi Aramco raises official selling price for Asian buyers",
    source: "WSJ",
    publishedAt: new Date(Date.now() - 6 * 3600_000).toISOString(),
    url: "#",
    sentiment: "bullish",
    tag: "OPEC",
  },
  {
    id: "n6",
    title: "Fed minutes hint at prolonged higher-for-longer rates path",
    source: "CNBC",
    publishedAt: new Date(Date.now() - 9 * 3600_000).toISOString(),
    url: "#",
    sentiment: "neutral",
    tag: "Macro",
  },
  {
    id: "n7",
    title: "US rig count falls for third consecutive week — Baker Hughes",
    source: "Baker Hughes",
    publishedAt: new Date(Date.now() - 22 * 3600_000).toISOString(),
    url: "#",
    sentiment: "bullish",
    tag: "US",
  },
];

/* ------------------------- Economic Calendar ------------------------- */

export const calendarEvents: CalendarEvent[] = [
  {
    time: "10:30",
    date: new Date().toISOString().slice(0, 10),
    country: "US",
    title: "EIA Crude Oil Inventories (w/w)",
    impact: "high",
    forecast: "-1.2M",
    previous: "+3.4M",
  },
  {
    time: "09:45",
    date: new Date().toISOString().slice(0, 10),
    country: "US",
    title: "S&P Global Services PMI",
    impact: "medium",
    forecast: "51.2",
    previous: "50.9",
  },
  {
    time: "14:00",
    date: new Date(Date.now() + 86400_000).toISOString().slice(0, 10),
    country: "US",
    title: "FOMC Meeting Minutes",
    impact: "high",
    previous: "—",
  },
  {
    time: "All day",
    date: new Date(Date.now() + 2 * 86400_000).toISOString().slice(0, 10),
    country: "SA",
    title: "OPEC Monthly Oil Market Report",
    impact: "high",
  },
  {
    time: "04:00",
    date: new Date(Date.now() + 2 * 86400_000).toISOString().slice(0, 10),
    country: "CN",
    title: "China Industrial Production (y/y)",
    impact: "medium",
    forecast: "5.8%",
    previous: "6.1%",
  },
];

/* ------------------------- Supply / Demand snapshot ------------------------- */

export const supplyDemand = {
  supplyMbpd: 102.1,
  demandMbpd: 101.4,
  opecShare: 0.33,
  usShare: 0.21,
  russiaShare: 0.1,
  otherShare: 0.36,
  inventoryChangeMb: -1.2,
  sprLevelMb: 367.2,
  rigCount: 497,
};

/* ------------------------- Sentiment ------------------------- */

export const sentiment = {
  fearGreed: 62, // 0-100
  label: "Greed",
  putCall: 0.78,
  longsPct: 64,
  rsi14: 58.4,
  ma50Signal: "bullish" as "bullish" | "bearish" | "neutral",
  ma200Signal: "bullish" as "bullish" | "bearish" | "neutral",
  trend: "Uptrend",
};
