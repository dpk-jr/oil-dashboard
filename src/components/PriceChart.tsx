import { useMemo, useState, type ButtonHTMLAttributes } from "react";
import {
  Area,
  Bar,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  ReferenceLine,
} from "recharts";
import {
  ArrowDownRight,
  ArrowUpRight,
  Download,
  Maximize2,
  Pause,
  Play,
  SlidersHorizontal,
} from "lucide-react";
import { generateCandles, instruments, type Timeframe } from "../lib/mock";
import {
  cls,
  downloadCSV,
  formatNumber,
  formatPercent,
  formatPrice,
} from "../lib/utils";
import { useMarket } from "../lib/store";
import { bollingerBands, sma } from "../lib/indicators";

const TIMEFRAMES: Timeframe[] = ["1H", "4H", "1D", "1W", "1M", "1Y"];

type Overlay = {
  sma20: boolean;
  sma50: boolean;
  bollinger: boolean;
  volume: boolean;
};

export default function PriceChart() {
  const { instrumentId, timeframe, setTimeframe, priceMap, live, setLive } =
    useMarket();
  const meta = instruments[instrumentId];
  const [chartType, setChartType] = useState<"area" | "bar">("area");
  const [overlays, setOverlays] = useState<Overlay>({
    sma20: true,
    sma50: true,
    bollinger: false,
    volume: true,
  });

  const candles = useMemo(
    () => generateCandles(instrumentId, timeframe),
    [instrumentId, timeframe]
  );

  // Replace the last candle's close with the live ticking price for continuity.
  const livePrice = priceMap[instrumentId]?.price ?? candles.at(-1)?.c ?? 0;
  const dataCandles = useMemo(() => {
    if (candles.length === 0) return candles;
    const copy = candles.slice();
    const last = { ...copy[copy.length - 1] };
    last.c = livePrice;
    last.h = Math.max(last.h, livePrice);
    last.l = Math.min(last.l, livePrice);
    copy[copy.length - 1] = last;
    return copy;
  }, [candles, livePrice]);

  const closes = useMemo(() => dataCandles.map((c) => c.c), [dataCandles]);
  const sma20 = useMemo(() => sma(closes, 20), [closes]);
  const sma50 = useMemo(() => sma(closes, 50), [closes]);
  const bb = useMemo(() => bollingerBands(closes, 20, 2), [closes]);

  const first = dataCandles[0]?.c ?? 0;
  const last = dataCandles[dataCandles.length - 1]?.c ?? 0;
  const change = last - first;
  const changePct = first === 0 ? 0 : (change / first) * 100;
  const isUp = change >= 0;

  const high = Math.max(...dataCandles.map((c) => c.h));
  const low = Math.min(...dataCandles.map((c) => c.l));
  const totalVolume = dataCandles.reduce((s, c) => s + c.v, 0);

  // Pad Y domain, account for BB if enabled.
  const yMin = overlays.bollinger
    ? Math.min(low, ...(bb.lower.filter((x) => x !== null) as number[]))
    : low;
  const yMax = overlays.bollinger
    ? Math.max(high, ...(bb.upper.filter((x) => x !== null) as number[]))
    : high;
  const pad = (yMax - yMin) * 0.1 || 1;
  const yDomain: [number, number] = [yMin - pad, yMax + pad];

  const data = dataCandles.map((c, i) => ({
    t: c.t,
    price: c.c,
    volume: c.v,
    tooltip: formatTimestamp(c.t, timeframe),
    sma20: sma20[i],
    sma50: sma50[i],
    bbU: bb.upper[i],
    bbL: bb.lower[i],
  }));

  function handleExport() {
    const rows: (string | number)[][] = [
      ["timestamp", "iso", "open", "high", "low", "close", "volume"],
      ...dataCandles.map((c) => [
        c.t,
        new Date(c.t).toISOString(),
        c.o.toFixed(4),
        c.h.toFixed(4),
        c.l.toFixed(4),
        c.c.toFixed(4),
        c.v,
      ]),
    ];
    downloadCSV(`${meta.symbol}_${timeframe}.csv`, rows);
  }

  return (
    <section className="card flex h-full flex-col">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line px-5 py-4">
        <div className="flex items-center gap-4">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-semibold">{meta.name}</h2>
              <span className="pill-neutral">{meta.symbol}</span>
              <span className="pill-neutral flex items-center gap-1.5">
                <span
                  className={cls(
                    "inline-block h-1.5 w-1.5 rounded-full",
                    live ? "live-dot bg-up" : "bg-fg-dim"
                  )}
                />
                {live ? "Live" : "Paused"}
              </span>
            </div>
            <div className="mt-1 text-[11px] text-fg-muted">
              {meta.exchange} · {meta.unit}
            </div>
          </div>

          <div className="ml-2 flex items-baseline gap-3">
            <div className="mono text-3xl font-semibold tracking-tight">
              ${formatPrice(last, meta.tickSize)}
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
                {formatNumber(change, meta.tickSize < 0.01 ? 4 : 2)}
              </span>
              <span className="mono">({formatPercent(changePct)})</span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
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
          <div className="flex items-center rounded-md border border-line bg-bg-800 p-0.5">
            {TIMEFRAMES.map((t) => (
              <button
                key={t}
                className={cls("tab", timeframe === t && "tab-active")}
                onClick={() => setTimeframe(t)}
              >
                {t}
              </button>
            ))}
          </div>
          <IndicatorMenu overlays={overlays} setOverlays={setOverlays} />
          <IconButton aria-label={live ? "Pause ticks" : "Resume ticks"} onClick={() => setLive(!live)}>
            {live ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          </IconButton>
          <IconButton aria-label="Export CSV" onClick={handleExport}>
            <Download className="h-4 w-4" />
          </IconButton>
          <IconButton aria-label="Fullscreen">
            <Maximize2 className="h-4 w-4" />
          </IconButton>
        </div>
      </div>

      {/* OHLC strip */}
      <div className="flex flex-wrap gap-x-6 gap-y-2 border-b border-line px-5 py-2 text-xs">
        <OHLC
          label="Open"
          value={`$${formatPrice(dataCandles[0]?.o ?? 0, meta.tickSize)}`}
        />
        <OHLC label="High" value={`$${formatPrice(high, meta.tickSize)}`} accent="up" />
        <OHLC label="Low" value={`$${formatPrice(low, meta.tickSize)}`} accent="down" />
        <OHLC label="Last" value={`$${formatPrice(last, meta.tickSize)}`} />
        <OHLC
          label="Volume"
          value={`${formatNumber(totalVolume / 1_000_000, 2)}M`}
        />
      </div>

      {/* Chart */}
      <div className="relative flex-1 p-2">
        <div className="h-[360px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={data} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="priceFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={isUp ? "#22c55e" : "#ef4444"} stopOpacity={0.35} />
                  <stop offset="100%" stopColor={isUp ? "#22c55e" : "#ef4444"} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="#1b2130" strokeDasharray="2 6" vertical={false} />
              <XAxis
                dataKey="t"
                tickFormatter={(t) => formatTimestamp(t, timeframe)}
                tick={{ fill: "#8b93a7", fontSize: 11 }}
                axisLine={{ stroke: "#222838" }}
                tickLine={false}
                minTickGap={40}
              />
              <YAxis
                yAxisId="price"
                domain={chartType === "area" ? yDomain : ["auto", "auto"]}
                tick={{ fill: "#8b93a7", fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                orientation="right"
                width={64}
                tickFormatter={(v) => `$${Number(v).toFixed(meta.tickSize < 0.01 ? 3 : 2)}`}
              />
              <Tooltip
                content={<ChartTooltip tickSize={meta.tickSize} />}
                cursor={{ stroke: "#2a3145", strokeDasharray: "4 4" }}
              />

              {chartType === "area" ? (
                <>
                  {overlays.bollinger && (
                    <>
                      <Line
                        yAxisId="price"
                        type="monotone"
                        dataKey="bbU"
                        stroke="#6366f1"
                        strokeWidth={1}
                        strokeDasharray="4 4"
                        dot={false}
                        connectNulls
                        isAnimationActive={false}
                        name="BB Upper"
                      />
                      <Line
                        yAxisId="price"
                        type="monotone"
                        dataKey="bbL"
                        stroke="#6366f1"
                        strokeWidth={1}
                        strokeDasharray="4 4"
                        dot={false}
                        connectNulls
                        isAnimationActive={false}
                        name="BB Lower"
                      />
                    </>
                  )}
                  <ReferenceLine
                    yAxisId="price"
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
                    yAxisId="price"
                    type="monotone"
                    dataKey="price"
                    stroke={isUp ? "#22c55e" : "#ef4444"}
                    strokeWidth={2}
                    fill="url(#priceFill)"
                    isAnimationActive={false}
                    name="Price"
                  />
                  {overlays.sma20 && (
                    <Line
                      yAxisId="price"
                      type="monotone"
                      dataKey="sma20"
                      stroke="#f59e0b"
                      strokeWidth={1.5}
                      dot={false}
                      connectNulls
                      isAnimationActive={false}
                      name="SMA 20"
                    />
                  )}
                  {overlays.sma50 && (
                    <Line
                      yAxisId="price"
                      type="monotone"
                      dataKey="sma50"
                      stroke="#38bdf8"
                      strokeWidth={1.5}
                      dot={false}
                      connectNulls
                      isAnimationActive={false}
                      name="SMA 50"
                    />
                  )}
                </>
              ) : (
                <Bar
                  yAxisId="price"
                  dataKey="volume"
                  fill={isUp ? "#22c55e" : "#ef4444"}
                  fillOpacity={0.6}
                  radius={[2, 2, 0, 0]}
                  isAnimationActive={false}
                  name="Volume"
                />
              )}
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Legend for active overlays */}
      {chartType === "area" && (overlays.sma20 || overlays.sma50 || overlays.bollinger) && (
        <div className="flex flex-wrap items-center gap-3 border-t border-line px-5 py-2 text-[11px] text-fg-muted">
          {overlays.sma20 && <LegendDot color="#f59e0b" label="SMA 20" />}
          {overlays.sma50 && <LegendDot color="#38bdf8" label="SMA 50" />}
          {overlays.bollinger && <LegendDot color="#6366f1" label="Bollinger (20, 2)" />}
        </div>
      )}
    </section>
  );
}

function LegendDot({ color, label }: { color: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className="inline-block h-2 w-2 rounded-full" style={{ background: color }} />
      {label}
    </span>
  );
}

function IndicatorMenu({
  overlays,
  setOverlays,
}: {
  overlays: Overlay;
  setOverlays: (o: Overlay) => void;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative">
      <IconButton aria-label="Indicators" onClick={() => setOpen((o) => !o)}>
        <SlidersHorizontal className="h-4 w-4" />
      </IconButton>
      {open && (
        <>
          <button
            aria-label="Close menu"
            className="fixed inset-0 z-10"
            onClick={() => setOpen(false)}
          />
          <div className="absolute right-0 top-full z-20 mt-1 w-48 rounded-lg border border-line bg-bg-800 p-2 shadow-xl">
            <OverlayRow
              label="SMA 20"
              active={overlays.sma20}
              color="#f59e0b"
              onToggle={() => setOverlays({ ...overlays, sma20: !overlays.sma20 })}
            />
            <OverlayRow
              label="SMA 50"
              active={overlays.sma50}
              color="#38bdf8"
              onToggle={() => setOverlays({ ...overlays, sma50: !overlays.sma50 })}
            />
            <OverlayRow
              label="Bollinger Bands"
              active={overlays.bollinger}
              color="#6366f1"
              onToggle={() => setOverlays({ ...overlays, bollinger: !overlays.bollinger })}
            />
          </div>
        </>
      )}
    </div>
  );
}

function OverlayRow({
  label,
  active,
  color,
  onToggle,
}: {
  label: string;
  active: boolean;
  color: string;
  onToggle: () => void;
}) {
  return (
    <button
      className="flex w-full items-center justify-between rounded-md px-2 py-1.5 text-left text-xs hover:bg-bg-700"
      onClick={onToggle}
    >
      <span className="flex items-center gap-2">
        <span className="inline-block h-2 w-2 rounded-full" style={{ background: color }} />
        {label}
      </span>
      <span
        className={cls(
          "inline-flex h-4 w-7 items-center rounded-full p-0.5 transition",
          active ? "bg-brand" : "bg-bg-600"
        )}
      >
        <span
          className={cls(
            "h-3 w-3 rounded-full bg-bg-900 transition",
            active ? "translate-x-3" : "translate-x-0"
          )}
        />
      </span>
    </button>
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

function IconButton({
  children,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...rest}
      className="inline-flex h-8 w-8 items-center justify-center rounded-md text-fg-muted hover:bg-bg-700 hover:text-fg"
    >
      {children}
    </button>
  );
}

function ChartTooltip({
  active,
  payload,
  tickSize,
}: {
  active?: boolean;
  payload?: Array<{ payload: { t: number; price: number; volume: number; tooltip: string } }>;
  tickSize: number;
}) {
  if (!active || !payload?.length) return null;
  const p = payload[0].payload;
  return (
    <div className="rounded-md border border-line bg-bg-800/95 px-3 py-2 text-xs shadow-xl">
      <div className="text-fg-muted">{p.tooltip}</div>
      <div className="mono mt-1 text-sm font-semibold">
        ${formatPrice(p.price, tickSize)}
      </div>
      <div className="mono text-fg-muted">Vol: {formatNumber(p.volume, 0)}</div>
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

