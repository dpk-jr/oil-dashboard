import { useMemo, useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  ReferenceLine,
} from "recharts";
import { ArrowDownRight, ArrowUpRight, Maximize2 } from "lucide-react";
import { generateCandles, type Timeframe } from "../lib/mock";
import { cls, formatNumber, formatPercent, formatUSD } from "../lib/utils";

const TIMEFRAMES: Timeframe[] = ["1H", "4H", "1D", "1W", "1M", "1Y"];

export default function PriceChart() {
  const [tf, setTf] = useState<Timeframe>("1D");
  const [chartType, setChartType] = useState<"area" | "bar">("area");

  const candles = useMemo(() => generateCandles(tf), [tf]);

  const first = candles[0]?.c ?? 0;
  const last = candles[candles.length - 1]?.c ?? 0;
  const change = last - first;
  const changePct = (change / first) * 100;
  const isUp = change >= 0;

  const high = Math.max(...candles.map((c) => c.h));
  const low = Math.min(...candles.map((c) => c.l));

  const yDomain: [number, number] = [
    +(low - (high - low) * 0.1).toFixed(2),
    +(high + (high - low) * 0.1).toFixed(2),
  ];

  const data = candles.map((c) => ({
    t: c.t,
    price: +c.c.toFixed(2),
    volume: c.v,
    tooltip: formatTimestamp(c.t, tf),
  }));

  return (
    <section className="card flex h-full flex-col">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line px-5 py-4">
        <div className="flex items-center gap-4">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-semibold">WTI Crude Oil</h2>
              <span className="pill-neutral">CL1!</span>
              <span className="pill-neutral flex items-center gap-1.5">
                <span className="live-dot inline-block h-1.5 w-1.5 rounded-full bg-up" />
                Live
              </span>
            </div>
            <div className="mt-1 text-[11px] text-fg-muted">
              NYMEX · USD / Barrel
            </div>
          </div>

          <div className="ml-2 flex items-baseline gap-3">
            <div className="mono text-3xl font-semibold tracking-tight">
              {formatUSD(last)}
            </div>
            <div
              className={cls(
                "flex items-center gap-1 text-sm font-medium",
                isUp ? "text-up" : "text-down"
              )}
            >
              {isUp ? (
                <ArrowUpRight className="h-4 w-4" />
              ) : (
                <ArrowDownRight className="h-4 w-4" />
              )}
              <span className="mono">
                {isUp ? "+" : ""}
                {formatNumber(change)}
              </span>
              <span className="mono">({formatPercent(changePct)})</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Chart type */}
          <div className="flex items-center rounded-md border border-line bg-bg-800 p-0.5">
            <button
              className={cls("tab", chartType === "area" && "tab-active")}
              onClick={() => setChartType("area")}
            >
              Area
            </button>
            <button
              className={cls("tab", chartType === "bar" && "tab-active")}
              onClick={() => setChartType("bar")}
            >
              Volume
            </button>
          </div>
          {/* Timeframes */}
          <div className="flex items-center rounded-md border border-line bg-bg-800 p-0.5">
            {TIMEFRAMES.map((t) => (
              <button
                key={t}
                className={cls("tab", tf === t && "tab-active")}
                onClick={() => setTf(t)}
              >
                {t}
              </button>
            ))}
          </div>
          <button
            className="inline-flex h-8 w-8 items-center justify-center rounded-md text-fg-muted hover:bg-bg-700 hover:text-fg"
            aria-label="Fullscreen"
          >
            <Maximize2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* OHLC strip */}
      <div className="flex flex-wrap gap-x-6 gap-y-2 border-b border-line px-5 py-2 text-xs">
        <OHLC label="Open" value={formatUSD(candles[0]?.o ?? 0)} />
        <OHLC label="High" value={formatUSD(high)} accent="up" />
        <OHLC label="Low" value={formatUSD(low)} accent="down" />
        <OHLC label="Close" value={formatUSD(last)} />
        <OHLC
          label="24h Volume"
          value={`${formatNumber(
            candles.reduce((s, c) => s + c.v, 0) / 1_000_000,
            2
          )}M bbl`}
        />
      </div>

      {/* Chart area */}
      <div className="relative flex-1 p-2">
        <div className="h-[360px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            {chartType === "area" ? (
              <AreaChart data={data} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="priceFill" x1="0" y1="0" x2="0" y2="1">
                    <stop
                      offset="0%"
                      stopColor={isUp ? "#22c55e" : "#ef4444"}
                      stopOpacity={0.35}
                    />
                    <stop
                      offset="100%"
                      stopColor={isUp ? "#22c55e" : "#ef4444"}
                      stopOpacity={0}
                    />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="#1b2130" strokeDasharray="2 6" vertical={false} />
                <XAxis
                  dataKey="t"
                  tickFormatter={(t) => formatTimestamp(t, tf)}
                  tick={{ fill: "#8b93a7", fontSize: 11 }}
                  axisLine={{ stroke: "#222838" }}
                  tickLine={false}
                  minTickGap={40}
                />
                <YAxis
                  domain={yDomain}
                  tick={{ fill: "#8b93a7", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  orientation="right"
                  width={56}
                  tickFormatter={(v) => `$${Number(v).toFixed(2)}`}
                />
                <Tooltip
                  content={<ChartTooltip />}
                  cursor={{ stroke: "#2a3145", strokeDasharray: "4 4" }}
                />
                <ReferenceLine
                  y={first}
                  stroke="#5a6274"
                  strokeDasharray="3 4"
                  label={{
                    value: "Open",
                    fill: "#5a6274",
                    fontSize: 10,
                    position: "insideTopLeft",
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="price"
                  stroke={isUp ? "#22c55e" : "#ef4444"}
                  strokeWidth={2}
                  fill="url(#priceFill)"
                  isAnimationActive={false}
                />
              </AreaChart>
            ) : (
              <BarChart data={data} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
                <CartesianGrid stroke="#1b2130" strokeDasharray="2 6" vertical={false} />
                <XAxis
                  dataKey="t"
                  tickFormatter={(t) => formatTimestamp(t, tf)}
                  tick={{ fill: "#8b93a7", fontSize: 11 }}
                  axisLine={{ stroke: "#222838" }}
                  tickLine={false}
                  minTickGap={40}
                />
                <YAxis
                  tick={{ fill: "#8b93a7", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  orientation="right"
                  width={56}
                  tickFormatter={(v) => `${(Number(v) / 1000).toFixed(0)}k`}
                />
                <Tooltip
                  content={<VolumeTooltip />}
                  cursor={{ fill: "rgba(255,255,255,0.03)" }}
                />
                <Bar
                  dataKey="volume"
                  fill={isUp ? "#22c55e" : "#ef4444"}
                  fillOpacity={0.6}
                  radius={[2, 2, 0, 0]}
                  isAnimationActive={false}
                />
              </BarChart>
            )}
          </ResponsiveContainer>
        </div>
      </div>
    </section>
  );
}

function OHLC({
  label,
  value,
  accent,
}: {
  label: string;
  value: string;
  accent?: "up" | "down";
}) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-fg-dim">{label}</span>
      <span
        className={cls(
          "mono",
          accent === "up" && "text-up",
          accent === "down" && "text-down"
        )}
      >
        {value}
      </span>
    </div>
  );
}

function ChartTooltip({ active, payload }: any) {
  if (!active || !payload?.length) return null;
  const p = payload[0].payload;
  return (
    <div className="rounded-md border border-line bg-bg-800/95 px-3 py-2 text-xs shadow-xl">
      <div className="text-fg-muted">{p.tooltip}</div>
      <div className="mono mt-1 text-sm font-semibold">
        {formatUSD(p.price)}
      </div>
      <div className="mono text-fg-muted">
        Vol: {formatNumber(p.volume, 0)}
      </div>
    </div>
  );
}

function VolumeTooltip({ active, payload }: any) {
  if (!active || !payload?.length) return null;
  const p = payload[0].payload;
  return (
    <div className="rounded-md border border-line bg-bg-800/95 px-3 py-2 text-xs shadow-xl">
      <div className="text-fg-muted">{p.tooltip}</div>
      <div className="mono mt-1 text-sm font-semibold">
        {formatNumber(p.volume, 0)} bbl
      </div>
    </div>
  );
}

function formatTimestamp(t: number, tf: Timeframe) {
  const d = new Date(t);
  if (tf === "1H" || tf === "4H" || tf === "1D") {
    return d.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
  }
  return d.toLocaleDateString("en-US", { month: "short", day: "2-digit" });
}
