import { Wind } from "lucide-react";
import { productionAtRisk, storms, type Storm } from "../lib/mock";
import { cls, formatNumber } from "../lib/utils";

const CAT_COLOR: Record<Storm["category"], string> = {
  TD: "#60a5fa",
  TS: "#22d3ee",
  Cat1: "#facc15",
  Cat2: "#f59e0b",
  Cat3: "#f97316",
  Cat4: "#ef4444",
  Cat5: "#b91c1c",
};

export default function GulfWeather() {
  return (
    <section className="card flex h-full flex-col">
      <div className="card-header">
        <div className="flex items-center gap-2">
          <Wind className="h-4 w-4 text-fg-muted" />
          <h3 className="card-title">Gulf of Mexico Watch</h3>
        </div>
        <span className="pill-neutral">{productionAtRisk.lastUpdated}</span>
      </div>

      <div className="grid grid-cols-3 gap-2 border-b border-line p-4">
        <Mini
          label="Oil shut-in"
          value={`${formatNumber(productionAtRisk.shutInOilPct, 1)}%`}
          tone={productionAtRisk.shutInOilPct > 5 ? "down" : "neutral"}
        />
        <Mini
          label="Gas shut-in"
          value={`${formatNumber(productionAtRisk.shutInGasPct, 1)}%`}
          tone={productionAtRisk.shutInGasPct > 5 ? "down" : "neutral"}
        />
        <Mini
          label="Platforms"
          value={`${productionAtRisk.platformsMonitored}`}
        />
      </div>

      <div className="flex-1 divide-y divide-line">
        {storms.length === 0 ? (
          <div className="px-4 py-6 text-center text-sm text-fg-muted">
            No active threats.
          </div>
        ) : (
          storms.map((s) => (
            <div key={s.id} className="grid grid-cols-[auto_1fr_auto] items-center gap-3 px-4 py-3 text-[12px]">
              <span
                className="mono flex h-8 w-12 items-center justify-center rounded-md text-[11px] font-semibold"
                style={{
                  background: `${CAT_COLOR[s.category]}22`,
                  color: CAT_COLOR[s.category],
                  border: `1px solid ${CAT_COLOR[s.category]}55`,
                }}
              >
                {s.category}
              </span>
              <div>
                <div className="text-sm text-fg">{s.name}</div>
                <div className="text-[11px] text-fg-muted">
                  {s.windMph} mph sustained · {s.pathDistanceMi} mi from platforms
                </div>
              </div>
              <div className="text-right">
                <div
                  className={cls(
                    "mono text-sm font-semibold",
                    s.probabilityPct > 40 ? "text-down" : "text-fg"
                  )}
                >
                  {s.probabilityPct}%
                </div>
                <div className="text-[10px] text-fg-dim">production risk</div>
              </div>
            </div>
          ))
        )}
      </div>
    </section>
  );
}

function Mini({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone?: "up" | "down" | "neutral";
}) {
  return (
    <div className="rounded-lg border border-line bg-bg-800/60 p-2.5">
      <div className="stat-label">{label}</div>
      <div
        className={cls(
          "mono mt-1 text-sm font-semibold",
          tone === "up" && "text-up",
          tone === "down" && "text-down"
        )}
      >
        {value}
      </div>
    </div>
  );
}
