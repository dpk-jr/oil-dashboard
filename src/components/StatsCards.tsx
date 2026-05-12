import type { ReactNode } from "react";
import {
  Activity,
  BarChart3,
  Coins,
  Droplets,
  Layers,
  TrendingUp,
} from "lucide-react";
import {
  cls,
  clamp,
  formatCompact,
  formatCompactUSD,
  formatPercent,
} from "../lib/utils";
import { useMarket } from "../lib/store";
import { instruments } from "../lib/mock";

/**
 * We repurpose crypto-style metrics for the oil market:
 *  - Market Cap   ≈ spot price × circulating supply (proven + ready-to-sell barrels)
 *  - FDV          ≈ spot price × proven global reserves
 *  - 24h Volume   ≈ traded notional across WTI/Brent futures (static for now)
 */

const VOLUME_24H_USD = 142_000_000_000;
const OPEN_INTEREST_USD = 96_500_000_000;

type Stat = {
  label: string;
  value: string;
  sub?: string;
  delta?: number;
  icon: ReactNode;
  accent?: "up" | "down" | "neutral";
  progress?: number;
  hint?: string;
};

export default function StatsCards() {
  const { instrumentId, priceMap } = useMarket();
  const meta = instruments[instrumentId];
  const price = priceMap[instrumentId]?.price ?? meta.basePrice;
  const changePct = priceMap[instrumentId]?.changePct ?? 0;
  const change = priceMap[instrumentId]?.change ?? 0;

  const mcap = price * meta.circulating;
  const fdv = price * meta.reserves;
  const circOfReservesPct = (meta.circulating / meta.reserves) * 100;

  const stats: Stat[] = [
    {
      label: "Market Cap",
      value: formatCompactUSD(mcap),
      sub: `${formatCompact(meta.circulating)} ${unitWord(meta.unit)} circulating`,
      delta: changePct,
      icon: <Coins className="h-4 w-4" />,
      accent: changePct >= 0 ? "up" : "down",
      hint: "Spot price × commercial + strategic stocks",
    },
    {
      label: "Fully Diluted Valuation",
      value: formatCompactUSD(fdv),
      sub: `${formatCompact(meta.reserves)} ${unitWord(meta.unit)} proven reserves`,
      delta: changePct,
      icon: <Layers className="h-4 w-4" />,
      accent: changePct >= 0 ? "up" : "down",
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
      value: `${change >= 0 ? "+" : ""}$${Math.abs(change).toFixed(
        meta.tickSize < 0.01 ? 4 : 2
      )}`,
      sub: "vs session open",
      delta: changePct,
      icon: <TrendingUp className="h-4 w-4" />,
      accent: changePct >= 0 ? "up" : "down",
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
      value: `${formatCompact(meta.circulating)} ${unitWord(meta.unit)}`,
      sub: `${circOfReservesPct.toFixed(2)}% of reserves`,
      icon: <Droplets className="h-4 w-4" />,
      accent: "neutral",
      progress: clamp(circOfReservesPct, 1, 100),
    },
  ];

  return (
    <section className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
      {stats.map((s) => (
        <StatCard key={s.label} {...s} />
      ))}
    </section>
  );
}

function unitWord(unit: string) {
  if (unit.includes("Barrel")) return "bbl";
  if (unit.includes("MMBtu")) return "MMBtu";
  if (unit.includes("Gallon")) return "gal";
  return "units";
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
      <div className="stat-value mt-2">{value}</div>
      {sub && <div className="mt-0.5 text-[11px] text-fg-muted">{sub}</div>}
      {typeof progress === "number" && (
        <div className="mt-3 h-1 w-full overflow-hidden rounded-full bg-bg-700">
          <div
            className={cls(
              "h-full rounded-full",
              accent === "down" ? "bg-down" : "bg-brand"
            )}
            style={{ width: `${clamp(progress, 2, 100)}%` }}
          />
        </div>
      )}
      {hint && (
        <div className="mt-2 text-[10px] leading-snug text-fg-dim">{hint}</div>
      )}
    </div>
  );
}
