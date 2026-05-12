import type { ReactNode } from "react";
import {
  Activity,
  BarChart3,
  Coins,
  Droplets,
  Layers,
  TrendingUp,
} from "lucide-react";
import { cls, formatCompact, formatCompactUSD, formatPercent } from "../lib/utils";

/**
 * We repurpose crypto-style metrics for the oil market:
 *  - Market Cap   ≈ spot price × circulating supply (proven + ready-to-sell barrels)
 *  - FDV          ≈ spot price × fully diluted reserves (proven global reserves)
 *  - 24h Volume   ≈ traded notional across WTI/Brent futures
 *  - Open Interest, Circulating Supply, 24h Change round it out.
 */

const PRICE = 82.45;
const CIRCULATING_BARRELS = 1_650_000_000; // ~commercial + strategic stocks
const PROVEN_RESERVES = 1_730_000_000_000; // ~global proven reserves (bbl)
const VOLUME_24H_USD = 142_000_000_000;
const OPEN_INTEREST_USD = 96_500_000_000;

type Stat = {
  label: string;
  value: string;
  sub?: string;
  delta?: number; // %
  icon: ReactNode;
  accent?: "up" | "down" | "neutral";
  progress?: number; // 0-100 for a small bar
  hint?: string;
};

const stats: Stat[] = [
  {
    label: "Market Cap",
    value: formatCompactUSD(PRICE * CIRCULATING_BARRELS),
    sub: `${formatCompact(CIRCULATING_BARRELS)} bbl circulating`,
    delta: 1.24,
    icon: <Coins className="h-4 w-4" />,
    accent: "up",
    hint: "Spot price × commercial + strategic stocks",
  },
  {
    label: "Fully Diluted Valuation",
    value: formatCompactUSD(PRICE * PROVEN_RESERVES),
    sub: `${formatCompact(PROVEN_RESERVES)} bbl proven reserves`,
    delta: 0.32,
    icon: <Layers className="h-4 w-4" />,
    accent: "up",
    hint: "Spot price × global proven reserves",
  },
  {
    label: "24h Volume",
    value: formatCompactUSD(VOLUME_24H_USD),
    sub: "WTI + Brent futures",
    delta: 4.8,
    icon: <BarChart3 className="h-4 w-4" />,
    accent: "up",
  },
  {
    label: "24h Change",
    value: "+$1.01",
    sub: "vs previous close",
    delta: 1.24,
    icon: <TrendingUp className="h-4 w-4" />,
    accent: "up",
  },
  {
    label: "Open Interest",
    value: formatCompactUSD(OPEN_INTEREST_USD),
    sub: "1,170,342 contracts",
    delta: -0.76,
    icon: <Activity className="h-4 w-4" />,
    accent: "down",
    progress: 62,
    hint: "Long/short positioning balance",
  },
  {
    label: "Circulating Supply",
    value: `${formatCompact(CIRCULATING_BARRELS)} bbl`,
    sub: `${Math.round((CIRCULATING_BARRELS / PROVEN_RESERVES) * 10000) / 100}% of reserves`,
    icon: <Droplets className="h-4 w-4" />,
    accent: "neutral",
    progress: (CIRCULATING_BARRELS / PROVEN_RESERVES) * 100 * 50, // scaled for visual
  },
];

export default function StatsCards() {
  return (
    <section className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
      {stats.map((s) => (
        <StatCard key={s.label} {...s} />
      ))}
    </section>
  );
}

function StatCard({
  label,
  value,
  sub,
  delta,
  icon,
  accent = "neutral",
  progress,
  hint,
}: Stat) {
  return (
    <div className="card p-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-fg-muted">
          <span className="flex h-6 w-6 items-center justify-center rounded-md bg-bg-700 text-fg">
            {icon}
          </span>
          <span className="stat-label">{label}</span>
        </div>
        {typeof delta === "number" && (
          <span
            className={cls(
              delta >= 0 ? "text-up" : "text-down",
              "mono text-[11px] font-medium"
            )}
          >
            {formatPercent(delta)}
          </span>
        )}
      </div>
      <div className="mt-2 stat-value">{value}</div>
      {sub && <div className="mt-0.5 text-[11px] text-fg-muted">{sub}</div>}
      {typeof progress === "number" && (
        <div className="mt-3 h-1 w-full overflow-hidden rounded-full bg-bg-700">
          <div
            className={cls(
              "h-full rounded-full",
              accent === "down" ? "bg-down" : "bg-brand"
            )}
            style={{ width: `${Math.min(100, Math.max(2, progress))}%` }}
          />
        </div>
      )}
      {hint && (
        <div className="mt-2 text-[10px] leading-snug text-fg-dim">{hint}</div>
      )}
    </div>
  );
}
