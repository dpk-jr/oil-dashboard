import { useMemo, useState } from "react";
import { equities, type Equity } from "../lib/mock";
import { cls, formatCompactUSD, formatPercent } from "../lib/utils";

type Sector = Equity["sector"] | "All";
const SECTORS: Sector[] = ["All", "Integrated", "E&P", "Services", "Midstream", "Refining"];

export default function EquityHeatmap() {
  const [sector, setSector] = useState<Sector>("All");

  const items = useMemo(
    () => (sector === "All" ? equities : equities.filter((e) => e.sector === sector)),
    [sector]
  );
  const totalMcap = items.reduce((s, e) => s + e.mcapUsd, 0);

  return (
    <section className="card flex h-full flex-col">
      <div className="card-header">
        <h3 className="card-title">Energy Equities</h3>
        <span className="pill-neutral">{formatCompactUSD(totalMcap)} mcap</span>
      </div>
      <div className="flex flex-wrap gap-1 border-b border-line px-3 py-2">
        {SECTORS.map((s) => (
          <button
            key={s}
            onClick={() => setSector(s)}
            className={cls("tab", sector === s && "tab-active")}
          >
            {s}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-3 gap-1 overflow-y-auto p-2 sm:grid-cols-4 lg:grid-cols-6">
        {items.map((e) => {
          const up = e.change1d >= 0;
          const intensity = Math.min(1, Math.abs(e.change1d) / 1.5);
          const bg = up
            ? `rgba(34,197,94,${0.12 + intensity * 0.35})`
            : `rgba(239,68,68,${0.12 + intensity * 0.35})`;
          return (
            <div
              key={e.ticker}
              title={`${e.name} · ${e.sector}`}
              className="rounded-md border border-line p-2 text-center"
              style={{ background: bg }}
            >
              <div className="mono text-[12px] font-semibold text-fg">{e.ticker}</div>
              <div className="text-[10px] text-fg-muted">{formatCompactUSD(e.mcapUsd)}</div>
              <div
                className={cls("mono mt-0.5 text-[11px] font-semibold", up ? "text-up" : "text-down")}
              >
                {formatPercent(e.change1d)}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
