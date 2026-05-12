import { hashString, mulberry32 } from "./utils";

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
  time: string;
  date: string;
  country: "US" | "EU" | "CN" | "SA" | "RU" | "GLOBAL";
  title: string;
  impact: "low" | "medium" | "high";
  forecast?: string;
  previous?: string;
};

/* ------------------------- Instruments ------------------------- */

export type InstrumentId =
  | "WTI"
  | "BRENT"
  | "NG"
  | "RBOB"
  | "HO"
  | "DUBAI"
  | "WCS";

export type Instrument = {
  id: InstrumentId;
  symbol: string; // e.g. "CL1!"
  name: string;
  exchange: string;
  unit: string; // "USD / Barrel"
  basePrice: number;
  tickSize: number;
  circulating: number; // barrels
  reserves: number; // barrels (total)
};

export const instruments: Record<InstrumentId, Instrument> = {
  WTI: {
    id: "WTI",
    symbol: "CL1!",
    name: "WTI Crude Oil",
    exchange: "NYMEX",
    unit: "USD / Barrel",
    basePrice: 82.45,
    tickSize: 0.01,
    circulating: 1_650_000_000,
    reserves: 1_730_000_000_000,
  },
  BRENT: {
    id: "BRENT",
    symbol: "BZ1!",
    name: "Brent Crude Oil",
    exchange: "ICE",
    unit: "USD / Barrel",
    basePrice: 86.18,
    tickSize: 0.01,
    circulating: 2_100_000_000,
    reserves: 1_730_000_000_000,
  },
  NG: {
    id: "NG",
    symbol: "NG1!",
    name: "Henry Hub Natural Gas",
    exchange: "NYMEX",
    unit: "USD / MMBtu",
    basePrice: 2.31,
    tickSize: 0.001,
    circulating: 200_000_000,
    reserves: 206_000_000_000,
  },
  RBOB: {
    id: "RBOB",
    symbol: "RB1!",
    name: "RBOB Gasoline",
    exchange: "NYMEX",
    unit: "USD / Gallon",
    basePrice: 2.58,
    tickSize: 0.0001,
    circulating: 220_000_000,
    reserves: 1_200_000_000,
  },
  HO: {
    id: "HO",
    symbol: "HO1!",
    name: "NY Heating Oil",
    exchange: "NYMEX",
    unit: "USD / Gallon",
    basePrice: 2.47,
    tickSize: 0.0001,
    circulating: 180_000_000,
    reserves: 900_000_000,
  },
  DUBAI: {
    id: "DUBAI",
    symbol: "OQ1!",
    name: "Dubai Crude",
    exchange: "DME",
    unit: "USD / Barrel",
    basePrice: 84.62,
    tickSize: 0.01,
    circulating: 1_200_000_000,
    reserves: 800_000_000_000,
  },
  WCS: {
    id: "WCS",
    symbol: "WCS",
    name: "Western Canadian Select",
    exchange: "ICE",
    unit: "USD / Barrel",
    basePrice: 68.15,
    tickSize: 0.01,
    circulating: 380_000_000,
    reserves: 170_000_000_000,
  },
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
  instrument: InstrumentId,
  tf: Timeframe
): Candle[] {
  const meta = instruments[instrument];
  const seed = hashString(`${instrument}-${tf}`);
  const rnd = mulberry32(seed);
  const n = POINTS[tf];
  const step = STEP_MS[tf];
  const now = Date.now();
  const start = now - n * step;

  // Scale volatility relative to base price so cheap products (NG) still look sensible.
  const volScale = Math.max(0.002, meta.basePrice * 0.0025);
  const floor = meta.basePrice * 0.6;

  let price = meta.basePrice * (0.96 + rnd() * 0.06);
  const out: Candle[] = [];
  for (let i = 0; i < n; i++) {
    const drift = (rnd() - 0.5) * volScale * 12;
    const swing = volScale * (0.5 + rnd() * 1.2);
    const o = price;
    const c = Math.max(floor, o + drift);
    const h = Math.max(o, c) + rnd() * swing;
    const l = Math.min(o, c) - rnd() * swing;
    const v = Math.floor(60_000 + rnd() * 220_000);
    out.push({ t: start + i * step, o, h, l, c, v });
    price = c;
  }
  return out;
}

/* ------------------------- Ticker (header marquee) ------------------------- */

export const tickerAssets: TickerAsset[] = [
  { symbol: "WTI", name: "WTI Crude", price: 82.45, change24h: 1.24 },
  { symbol: "BRENT", name: "Brent Crude", price: 86.18, change24h: 0.91 },
  { symbol: "DUBAI", name: "Dubai Crude", price: 84.62, change24h: 0.78 },
  { symbol: "NG", name: "Natural Gas", price: 2.31, change24h: -2.12 },
  { symbol: "RBOB", name: "RBOB Gasoline", price: 2.58, change24h: 0.42 },
  { symbol: "HO", name: "Heating Oil", price: 2.47, change24h: -0.18 },
  { symbol: "XOM", name: "Exxon Mobil", price: 118.92, change24h: 0.65 },
  { symbol: "CVX", name: "Chevron", price: 162.4, change24h: -0.33 },
  { symbol: "SHEL", name: "Shell", price: 74.1, change24h: 0.27 },
  { symbol: "BP", name: "BP", price: 38.52, change24h: -0.41 },
  { symbol: "DXY", name: "Dollar Index", price: 104.12, change24h: -0.14 },
  { symbol: "GOLD", name: "Gold", price: 2362.8, change24h: 0.22 },
  { symbol: "SPX", name: "S&P 500", price: 5287.4, change24h: 0.48 },
  { symbol: "UST10", name: "US 10Y Yield", price: 4.42, change24h: -0.9 },
];

/* ------------------------- Order Book + Trades ------------------------- */

export function generateOrderBook(
  mid: number,
  tick = 0.01,
  grouping = 1,
  seed = 7
) {
  const rnd = mulberry32(seed + Math.floor(grouping * 1000));
  const step = tick * grouping;
  const bids: OrderBookRow[] = [];
  const asks: OrderBookRow[] = [];
  let bidTotal = 0;
  let askTotal = 0;
  for (let i = 0; i < 14; i++) {
    const bSize = Math.round(40 + rnd() * 900);
    const aSize = Math.round(40 + rnd() * 900);
    bidTotal += bSize;
    askTotal += aSize;
    const bidPrice = mid - (i + 1) * step - rnd() * step * 0.5;
    const askPrice = mid + (i + 1) * step + rnd() * step * 0.5;
    bids.push({ price: bidPrice, size: bSize, total: bidTotal });
    asks.push({ price: askPrice, size: aSize, total: askTotal });
  }
  return { bids, asks };
}

export function generateTrades(mid: number, tick = 0.01, seed = 11): Trade[] {
  const rnd = mulberry32(seed);
  const out: Trade[] = [];
  const now = Date.now();
  for (let i = 0; i < 28; i++) {
    const side: "buy" | "sell" = rnd() > 0.5 ? "buy" : "sell";
    const price = mid + (rnd() - 0.5) * tick * 25;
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
    url: "https://www.reuters.com/markets/commodities/",
    sentiment: "bullish",
    tag: "OPEC",
  },
  {
    id: "n2",
    title: "US crude inventories post surprise build of 3.4M barrels",
    source: "EIA",
    publishedAt: new Date(Date.now() - 55 * 60_000).toISOString(),
    url: "https://www.eia.gov/petroleum/weekly/",
    sentiment: "bearish",
    tag: "Inventory",
  },
  {
    id: "n3",
    title: "Red Sea shipping disruptions push freight premiums higher",
    source: "Bloomberg",
    publishedAt: new Date(Date.now() - 2 * 3600_000).toISOString(),
    url: "https://www.bloomberg.com/energy",
    sentiment: "bullish",
    tag: "Geopolitics",
  },
  {
    id: "n4",
    title: "China refinery runs ease as margins tighten on weak diesel demand",
    source: "S&P Global",
    publishedAt: new Date(Date.now() - 4 * 3600_000).toISOString(),
    url: "https://www.spglobal.com/commodityinsights/",
    sentiment: "bearish",
    tag: "Demand",
  },
  {
    id: "n5",
    title: "Saudi Aramco raises official selling price for Asian buyers",
    source: "WSJ",
    publishedAt: new Date(Date.now() - 6 * 3600_000).toISOString(),
    url: "https://www.wsj.com/news/markets/oil-gold-commodities-futures",
    sentiment: "bullish",
    tag: "OPEC",
  },
  {
    id: "n6",
    title: "Fed minutes hint at prolonged higher-for-longer rates path",
    source: "CNBC",
    publishedAt: new Date(Date.now() - 9 * 3600_000).toISOString(),
    url: "https://www.cnbc.com/energy/",
    sentiment: "neutral",
    tag: "Macro",
  },
  {
    id: "n7",
    title: "US rig count falls for third consecutive week — Baker Hughes",
    source: "Baker Hughes",
    publishedAt: new Date(Date.now() - 22 * 3600_000).toISOString(),
    url: "https://rigcount.bakerhughes.com/",
    sentiment: "bullish",
    tag: "US",
  },
  {
    id: "n8",
    title: "IEA trims 2026 oil demand growth forecast on slower EV adoption offset",
    source: "IEA",
    publishedAt: new Date(Date.now() - 28 * 3600_000).toISOString(),
    url: "https://www.iea.org/reports",
    sentiment: "bearish",
    tag: "Demand",
  },
];

/* ------------------------- Economic Calendar ------------------------- */

function todayPlus(days: number) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

export const calendarEvents: CalendarEvent[] = [
  {
    time: "10:30",
    date: todayPlus(0),
    country: "US",
    title: "EIA Crude Oil Inventories (w/w)",
    impact: "high",
    forecast: "-1.2M",
    previous: "+3.4M",
  },
  {
    time: "09:45",
    date: todayPlus(0),
    country: "US",
    title: "S&P Global Services PMI",
    impact: "medium",
    forecast: "51.2",
    previous: "50.9",
  },
  {
    time: "14:00",
    date: todayPlus(1),
    country: "US",
    title: "FOMC Meeting Minutes",
    impact: "high",
    previous: "—",
  },
  {
    time: "All day",
    date: todayPlus(2),
    country: "SA",
    title: "OPEC Monthly Oil Market Report",
    impact: "high",
  },
  {
    time: "04:00",
    date: todayPlus(2),
    country: "CN",
    title: "China Industrial Production (y/y)",
    impact: "medium",
    forecast: "5.8%",
    previous: "6.1%",
  },
  {
    time: "08:30",
    date: todayPlus(3),
    country: "US",
    title: "Nonfarm Payrolls",
    impact: "high",
    forecast: "175k",
    previous: "206k",
  },
  {
    time: "11:00",
    date: todayPlus(3),
    country: "EU",
    title: "ECB Interest Rate Decision",
    impact: "high",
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
  fearGreed: 62,
  label: "Greed",
  putCall: 0.78,
  longsPct: 64,
  rsi14: 58.4,
  ma50Signal: "bullish" as "bullish" | "bearish" | "neutral",
  ma200Signal: "bullish" as "bullish" | "bearish" | "neutral",
  trend: "Uptrend",
};

/* ------------------------- Refined product crack spreads ------------------------- */

export type CrackSpread = {
  name: string;
  value: number; // $/bbl
  change1d: number; // $/bbl
  hint: string;
};

export const crackSpreads: CrackSpread[] = [
  { name: "WTI 3-2-1", value: 24.6, change1d: 0.42, hint: "US Gulf Coast proxy" },
  { name: "Brent 3-2-1", value: 22.1, change1d: -0.18, hint: "NW Europe proxy" },
  { name: "Gasoil–Brent", value: 18.4, change1d: 0.27, hint: "Diesel margin, EU" },
  { name: "Jet–Brent", value: 21.7, change1d: 0.11, hint: "Jet kerosene margin" },
  { name: "HSFO–Brent", value: -12.8, change1d: -0.33, hint: "Bunker fuel (high-sulfur)" },
];

/* ------------------------- Energy equities heatmap ------------------------- */

export type Equity = {
  ticker: string;
  name: string;
  sector: "Integrated" | "E&P" | "Services" | "Midstream" | "Refining";
  mcapUsd: number;
  change1d: number; // %
};

export const equities: Equity[] = [
  { ticker: "XOM", name: "Exxon Mobil", sector: "Integrated", mcapUsd: 530e9, change1d: 0.65 },
  { ticker: "CVX", name: "Chevron", sector: "Integrated", mcapUsd: 300e9, change1d: -0.33 },
  { ticker: "SHEL", name: "Shell", sector: "Integrated", mcapUsd: 238e9, change1d: 0.27 },
  { ticker: "TTE", name: "TotalEnergies", sector: "Integrated", mcapUsd: 170e9, change1d: 0.14 },
  { ticker: "BP", name: "BP", sector: "Integrated", mcapUsd: 108e9, change1d: -0.41 },
  { ticker: "COP", name: "ConocoPhillips", sector: "E&P", mcapUsd: 140e9, change1d: 1.08 },
  { ticker: "EOG", name: "EOG Resources", sector: "E&P", mcapUsd: 72e9, change1d: 0.54 },
  { ticker: "PXD", name: "Pioneer Nat Res.", sector: "E&P", mcapUsd: 60e9, change1d: 0.32 },
  { ticker: "OXY", name: "Occidental", sector: "E&P", mcapUsd: 55e9, change1d: -1.12 },
  { ticker: "SLB", name: "Schlumberger", sector: "Services", mcapUsd: 67e9, change1d: 0.19 },
  { ticker: "HAL", name: "Halliburton", sector: "Services", mcapUsd: 30e9, change1d: -0.22 },
  { ticker: "BKR", name: "Baker Hughes", sector: "Services", mcapUsd: 33e9, change1d: 0.48 },
  { ticker: "ENB", name: "Enbridge", sector: "Midstream", mcapUsd: 99e9, change1d: 0.06 },
  { ticker: "KMI", name: "Kinder Morgan", sector: "Midstream", mcapUsd: 42e9, change1d: -0.17 },
  { ticker: "WMB", name: "Williams Cos.", sector: "Midstream", mcapUsd: 49e9, change1d: 0.23 },
  { ticker: "MPC", name: "Marathon Petroleum", sector: "Refining", mcapUsd: 65e9, change1d: 1.41 },
  { ticker: "PSX", name: "Phillips 66", sector: "Refining", mcapUsd: 52e9, change1d: 0.88 },
  { ticker: "VLO", name: "Valero Energy", sector: "Refining", mcapUsd: 46e9, change1d: 0.62 },
];

/* ------------------------- Geopolitics risk scores (0–10) ------------------------- */

export type GeopoliticalEvent = {
  region: string;
  country: string;
  score: number; // 0-10
  impact: "bullish" | "bearish" | "mixed";
  headline: string;
  coords: [number, number]; // [xPct, yPct] for a simple SVG map
};

export const geopoliticalEvents: GeopoliticalEvent[] = [
  {
    region: "Middle East",
    country: "Iran / Strait of Hormuz",
    score: 8.2,
    impact: "bullish",
    headline: "Tanker escorts raised on seizure threats",
    coords: [62, 46],
  },
  {
    region: "Middle East",
    country: "Red Sea / Bab-el-Mandeb",
    score: 7.4,
    impact: "bullish",
    headline: "Houthi missile fire reroutes Europe-Asia flows",
    coords: [56, 50],
  },
  {
    region: "Eurasia",
    country: "Russia / Ukraine",
    score: 6.9,
    impact: "mixed",
    headline: "Refinery strikes disrupt product exports",
    coords: [55, 32],
  },
  {
    region: "Americas",
    country: "Venezuela",
    score: 4.1,
    impact: "bearish",
    headline: "Sanctions relief tempers supply tightness",
    coords: [28, 55],
  },
  {
    region: "Africa",
    country: "Libya",
    score: 5.2,
    impact: "mixed",
    headline: "Eastern fields restart after political deal",
    coords: [51, 45],
  },
  {
    region: "Americas",
    country: "US Gulf Coast",
    score: 3.5,
    impact: "mixed",
    headline: "Early hurricane season elevates watch",
    coords: [24, 48],
  },
];

/* ------------------------- Gulf of Mexico weather / hurricane ------------------------- */

export type Storm = {
  id: string;
  name: string;
  category: "TD" | "TS" | "Cat1" | "Cat2" | "Cat3" | "Cat4" | "Cat5";
  windMph: number;
  probabilityPct: number; // of threatening production
  pathDistanceMi: number; // miles from key platforms
};

export const storms: Storm[] = [
  {
    id: "s1",
    name: "Invest 94L",
    category: "TD",
    windMph: 35,
    probabilityPct: 42,
    pathDistanceMi: 780,
  },
  {
    id: "s2",
    name: "TS Bryce",
    category: "TS",
    windMph: 55,
    probabilityPct: 18,
    pathDistanceMi: 1240,
  },
];

export const productionAtRisk = {
  shutInOilPct: 4.2,
  shutInGasPct: 6.1,
  platformsMonitored: 54,
  lastUpdated: "2h ago",
};
