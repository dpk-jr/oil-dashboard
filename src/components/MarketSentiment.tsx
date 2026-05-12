import { useMemo } from "react";
import { generateCandles, instruments, sentiment } from "../lib/mock";
import { rsi, sma } from "../lib/indicators";
import { cls } from "../lib/utils";
import { useMarket } from "../lib/store";

type Tone = "up" | "down" | "neutral";

export default function MarketSentiment() {
  const { instrumentId, timeframe, priceMap } = useMarket();
  const meta = instruments[instrumentId];
  const price = priceMap[instrumentId]?.price ?? meta.basePrice;

  // Derive live indicators from the same candle series used by the chart.
  const candles = useMemo(
    () => generateCandles(instrumentId, timeframe),
    [instrumentId, timeframe]
  );
  const closes = useMemo(() => {
    const arr = candles.map((c) => c.c);
    if (arr.length > 0) arr[arr.length - 1] = price;
    return arr;
  }, [candles, price]);

  const rsiSeries = useMemo(() => rsi(closes, 14), [closes]);
  const rsi14 = rsiSeries.at(-1) ?? sentiment.rsi14;
  const ma50Arr = useMemo(
    () => sma(closes, Math.min(50, Math.max(2, closes.length - 1))),
    [closes]
  );
  const ma50 = ma50Arr.at(-1) ?? price;

  const fg = sentiment.fearGreed;
  const fgColor =
    fg < 25
      ? "#ef4444"
      : fg < 45
      ? "#f59e0b"
      : fg < 55
      ? "#eab308"
      : fg < 75
      ? "#22c55e"
      : "#16a34a";

  const ma50Tone: Tone = price > ma50 ? "up" : price < ma50 ? "down" : "neutral";

  return (
    <section className="card flex h-full flex-col">
      <div className="card-header">
        <h3 className="card-title">Market Sentiment</h3>
        <span className="pill-neutral">Derived live</span>
      </div>

      <div className="flex flex-col gap-4 p-4">
        <div className="flex items-center gap-4">
          <Gauge value={fg} color={fgColor} />
          <div>
            <div className="stat-label">Fear &amp; Greed Index</div>
            <div className="mono text-2xl font-semibold">{fg}</div>
            <div className="text-xs font-medium" style={{ color: fgColor }}>
              {sentiment.label}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <Indicator
            label="RSI (14)"
            value={rsi14.toFixed(1)}
            tone={rsi14 > 70 ? "down" : rsi14 < 30 ? "up" : "neutral"}
            sub={
              rsi14 > 70 ? "Overbought" : rsi14 < 30 ? "Oversold" : "Neutral"
            }
          />
          <Indicator
            label="Put/Call"
            value={sentiment.putCall.toFixed(2)}
            tone={
              sentiment.putCall < 0.7
                ? "up"
                : sentiment.putCall > 1
                ? "down"
                : "neutral"
            }
            sub={
              sentiment.putCall < 0.7
                ? "Bullish"
                : sentiment.putCall > 1
                ? "Bearish"
                : "Neutral"
            }
          />
          <Indicator
            label="SMA 50"
            value={ma50Tone === "up" ? "Bullish" : ma50Tone === "down" ? "Bearish" : "Neutral"}
            tone={ma50Tone}
            sub={`${ma50Tone === "up" ? "Price above" : ma50Tone === "down" ? "Price below" : "On"} MA`}
          />
          <Indicator
            label="Momentum"
            value={rsi14 >= 50 ? "Positive" : "Negative"}
            tone={rsi14 >= 50 ? "up" : "down"}
            sub={`RSI ${rsi14.toFixed(0)}`}
          />
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between text-[11px] text-fg-muted">
            <span>Long / Short Positioning</span>
            <span className="mono">
              {sentiment.longsPct}% / {100 - sentiment.longsPct}%
            </span>
          </div>
          <div className="flex h-2 overflow-hidden rounded-full bg-bg-700">
            <div className="bg-up" style={{ width: `${sentiment.longsPct}%` }} />
            <div className="bg-down" style={{ width: `${100 - sentiment.longsPct}%` }} />
          </div>
          <div className="mt-2 text-[11px] text-fg-muted">
            Trend:{" "}
            <span className="text-fg">{ma50Tone === "up" ? "Uptrend" : ma50Tone === "down" ? "Downtrend" : "Sideways"}</span>
          </div>
        </div>
      </div>
    </section>
  );
}

function Indicator({
  label,
  value,
  sub,
  tone,
}: {
  label: string;
  value: string;
  sub?: string;
  tone: Tone;
}) {
  return (
    <div className="rounded-lg border border-line bg-bg-800/60 p-3">
      <div className="stat-label">{label}</div>
      <div
        className={cls(
          "mono mt-1 text-sm font-semibold",
          tone === "up" && "text-up",
          tone === "down" && "text-down",
          tone === "neutral" && "text-fg"
        )}
      >
        {value}
      </div>
      {sub && <div className="text-[11px] text-fg-muted">{sub}</div>}
    </div>
  );
}

function Gauge({ value, color }: { value: number; color: string }) {
  const size = 96;
  const stroke = 10;
  const r = (size - stroke) / 2;
  const c = Math.PI * r;
  const offset = c - (value / 100) * c;
  return (
    <svg width={size} height={size / 2 + 6} viewBox={`0 0 ${size} ${size / 2 + 6}`}>
      <g transform={`translate(${size / 2}, ${size / 2})`}>
        <path
          d={`M ${-r} 0 A ${r} ${r} 0 0 1 ${r} 0`}
          fill="none"
          stroke="#1e2433"
          strokeWidth={stroke}
          strokeLinecap="round"
        />
        <path
          d={`M ${-r} 0 A ${r} ${r} 0 0 1 ${r} 0`}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={`${c} ${c}`}
          strokeDashoffset={offset}
        />
      </g>
    </svg>
  );
}
