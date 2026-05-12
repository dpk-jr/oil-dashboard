import { sentiment } from "../lib/mock";
import { cls } from "../lib/utils";

export default function MarketSentiment() {
  const fg = sentiment.fearGreed;
  // Color by bucket
  const color =
    fg < 25
      ? "#ef4444"
      : fg < 45
      ? "#f59e0b"
      : fg < 55
      ? "#eab308"
      : fg < 75
      ? "#22c55e"
      : "#16a34a";

  return (
    <section className="card flex h-full flex-col">
      <div className="card-header">
        <h3 className="card-title">Market Sentiment</h3>
        <span className="pill-neutral">Updated 2m ago</span>
      </div>

      <div className="flex flex-col gap-4 p-4">
        {/* Fear & Greed gauge */}
        <div className="flex items-center gap-4">
          <Gauge value={fg} color={color} />
          <div>
            <div className="stat-label">Fear &amp; Greed Index</div>
            <div className="mono text-2xl font-semibold">{fg}</div>
            <div
              className="text-xs font-medium"
              style={{ color }}
            >
              {sentiment.label}
            </div>
          </div>
        </div>

        {/* Indicators grid */}
        <div className="grid grid-cols-2 gap-2">
          <Indicator label="RSI (14)" value={sentiment.rsi14.toFixed(1)} tone={sentiment.rsi14 > 70 ? "down" : sentiment.rsi14 < 30 ? "up" : "neutral"} sub={sentiment.rsi14 > 70 ? "Overbought" : sentiment.rsi14 < 30 ? "Oversold" : "Neutral"} />
          <Indicator label="Put/Call" value={sentiment.putCall.toFixed(2)} tone={sentiment.putCall < 0.7 ? "up" : sentiment.putCall > 1 ? "down" : "neutral"} sub={sentiment.putCall < 0.7 ? "Bullish" : sentiment.putCall > 1 ? "Bearish" : "Neutral"} />
          <Indicator label="MA 50" value={sentiment.ma50Signal} tone={toneFromSignal(sentiment.ma50Signal)} sub="Above price" />
          <Indicator label="MA 200" value={sentiment.ma200Signal} tone={toneFromSignal(sentiment.ma200Signal)} sub="Above price" />
        </div>

        {/* Long vs short positioning */}
        <div>
          <div className="mb-1.5 flex items-center justify-between text-[11px] text-fg-muted">
            <span>Long Positioning</span>
            <span className="mono">
              {sentiment.longsPct}% / {100 - sentiment.longsPct}%
            </span>
          </div>
          <div className="flex h-2 overflow-hidden rounded-full bg-bg-700">
            <div
              className="bg-up"
              style={{ width: `${sentiment.longsPct}%` }}
            />
            <div
              className="bg-down"
              style={{ width: `${100 - sentiment.longsPct}%` }}
            />
          </div>
          <div className="mt-2 text-[11px] text-fg-muted">
            Trend:{" "}
            <span className="text-fg">{sentiment.trend}</span>
          </div>
        </div>
      </div>
    </section>
  );
}

function toneFromSignal(s: "bullish" | "bearish" | "neutral") {
  return s === "bullish" ? "up" : s === "bearish" ? "down" : "neutral";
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
  tone: "up" | "down" | "neutral";
}) {
  return (
    <div className="rounded-lg border border-line bg-bg-800/60 p-3">
      <div className="stat-label">{label}</div>
      <div
        className={cls(
          "mono mt-1 text-sm font-semibold capitalize",
          tone === "up" && "text-up",
          tone === "down" && "text-down",
          tone === "neutral" && "text-fg"
        )}
      >
        {value}
      </div>
      {sub && (
        <div className="text-[11px] text-fg-muted">{sub}</div>
      )}
    </div>
  );
}

function Gauge({ value, color }: { value: number; color: string }) {
  // Half-circle gauge, value 0..100
  const size = 96;
  const stroke = 10;
  const r = (size - stroke) / 2;
  const c = Math.PI * r; // half circumference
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
