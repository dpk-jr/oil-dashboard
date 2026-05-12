/** Simple moving average. Returns an array of same length; first (period-1) values are null. */
export function sma(values: number[], period: number): (number | null)[] {
  const out: (number | null)[] = [];
  let sum = 0;
  for (let i = 0; i < values.length; i++) {
    sum += values[i];
    if (i >= period) sum -= values[i - period];
    out.push(i >= period - 1 ? sum / period : null);
  }
  return out;
}

/** Exponential moving average. */
export function ema(values: number[], period: number): (number | null)[] {
  const out: (number | null)[] = [];
  const k = 2 / (period + 1);
  let prev: number | null = null;
  for (let i = 0; i < values.length; i++) {
    if (i < period - 1) {
      out.push(null);
      continue;
    }
    if (prev === null) {
      // seed with SMA of first `period` values
      const seed =
        values.slice(0, period).reduce((a, b) => a + b, 0) / period;
      prev = seed;
      out.push(seed);
      continue;
    }
    prev = values[i] * k + prev * (1 - k);
    out.push(prev);
  }
  return out;
}

/** Relative Strength Index (Wilder smoothing). */
export function rsi(values: number[], period = 14): (number | null)[] {
  const out: (number | null)[] = new Array(values.length).fill(null);
  if (values.length < period + 1) return out;
  let gain = 0;
  let loss = 0;
  for (let i = 1; i <= period; i++) {
    const d = values[i] - values[i - 1];
    if (d >= 0) gain += d;
    else loss -= d;
  }
  let avgGain = gain / period;
  let avgLoss = loss / period;
  out[period] =
    avgLoss === 0 ? 100 : 100 - 100 / (1 + avgGain / Math.max(avgLoss, 1e-9));
  for (let i = period + 1; i < values.length; i++) {
    const d = values[i] - values[i - 1];
    const g = Math.max(0, d);
    const l = Math.max(0, -d);
    avgGain = (avgGain * (period - 1) + g) / period;
    avgLoss = (avgLoss * (period - 1) + l) / period;
    out[i] =
      avgLoss === 0 ? 100 : 100 - 100 / (1 + avgGain / Math.max(avgLoss, 1e-9));
  }
  return out;
}

/** Bollinger Bands: returns upper / mid (SMA) / lower. */
export function bollingerBands(
  values: number[],
  period = 20,
  k = 2
): {
  upper: (number | null)[];
  mid: (number | null)[];
  lower: (number | null)[];
} {
  const mid = sma(values, period);
  const upper: (number | null)[] = [];
  const lower: (number | null)[] = [];
  for (let i = 0; i < values.length; i++) {
    if (i < period - 1 || mid[i] === null) {
      upper.push(null);
      lower.push(null);
      continue;
    }
    const slice = values.slice(i - period + 1, i + 1);
    const m = mid[i] as number;
    const variance =
      slice.reduce((s, v) => s + (v - m) * (v - m), 0) / period;
    const sd = Math.sqrt(variance);
    upper.push(m + k * sd);
    lower.push(m - k * sd);
  }
  return { upper, mid, lower };
}

/** Volume-Weighted Average Price (single running series). */
export function vwap(
  prices: number[],
  volumes: number[]
): (number | null)[] {
  const out: (number | null)[] = [];
  let pv = 0;
  let v = 0;
  for (let i = 0; i < prices.length; i++) {
    pv += prices[i] * volumes[i];
    v += volumes[i];
    out.push(v > 0 ? pv / v : null);
  }
  return out;
}
