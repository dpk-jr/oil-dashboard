import { supplyDemand } from "../lib/mock";
import { cls, formatNumber } from "../lib/utils";

export default function SupplyDemand() {
  const { supplyMbpd, demandMbpd } = supplyDemand;
  const balance = supplyMbpd - demandMbpd;
  const oversupply = balance > 0;

  const shares: Array<[string, number, string]> = [
    ["OPEC+", supplyDemand.opecShare, "#f59e0b"],
    ["US", supplyDemand.usShare, "#22c55e"],
    ["Russia", supplyDemand.russiaShare, "#ef4444"],
    ["Other", supplyDemand.otherShare, "#6366f1"],
  ];

  return (
    <section className="card flex h-full flex-col">
      <div className="card-header">
        <h3 className="card-title">Supply &amp; Demand</h3>
        <span className="pill-neutral">Daily</span>
      </div>

      <div className="grid gap-4 p-4">
        {/* Supply vs Demand */}
        <div className="grid grid-cols-2 gap-3">
          <Tile
            label="Global Supply"
            value={`${formatNumber(supplyMbpd, 1)} Mb/d`}
            tone="up"
          />
          <Tile
            label="Global Demand"
            value={`${formatNumber(demandMbpd, 1)} Mb/d`}
            tone="down"
          />
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between text-[11px] text-fg-muted">
            <span>Balance</span>
            <span
              className={cls(
                "mono font-medium",
                oversupply ? "text-down" : "text-up"
              )}
            >
              {oversupply ? "+" : ""}
              {formatNumber(balance, 2)} Mb/d{" "}
              {oversupply ? "(Oversupply)" : "(Deficit)"}
            </span>
          </div>
          <div className="relative h-2 overflow-hidden rounded-full bg-bg-700">
            <div
              className={cls(
                "absolute left-1/2 top-0 h-full",
                oversupply ? "bg-down" : "bg-up"
              )}
              style={{
                width: `${Math.min(50, Math.abs(balance) * 20)}%`,
                transform: oversupply ? "translateX(0)" : "translateX(-100%)",
              }}
            />
            <div className="absolute left-1/2 top-0 h-full w-px bg-fg-dim/60" />
          </div>
        </div>

        {/* Supply share bar */}
        <div>
          <div className="mb-1.5 text-[11px] text-fg-muted">
            Supply share (by region)
          </div>
          <div className="flex h-2.5 overflow-hidden rounded-full">
            {shares.map(([name, share, color]) => (
              <div
                key={name}
                style={{ width: `${share * 100}%`, background: color }}
                title={`${name}: ${(share * 100).toFixed(0)}%`}
              />
            ))}
          </div>
          <div className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1 text-[11px]">
            {shares.map(([name, share, color]) => (
              <div key={name} className="flex items-center gap-2">
                <span
                  className="h-2 w-2 rounded-sm"
                  style={{ background: color }}
                />
                <span className="text-fg-muted">{name}</span>
                <span className="mono ml-auto text-fg">
                  {(share * 100).toFixed(0)}%
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Inventory / SPR / Rigs */}
        <div className="grid grid-cols-3 gap-2">
          <Mini
            label="Inventory Δ"
            value={`${supplyDemand.inventoryChangeMb > 0 ? "+" : ""}${formatNumber(supplyDemand.inventoryChangeMb, 1)} Mb`}
            tone={supplyDemand.inventoryChangeMb < 0 ? "up" : "down"}
          />
          <Mini
            label="US SPR"
            value={`${formatNumber(supplyDemand.sprLevelMb, 1)} Mb`}
          />
          <Mini
            label="Rig count"
            value={`${supplyDemand.rigCount}`}
          />
        </div>
      </div>
    </section>
  );
}

function Tile({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone: "up" | "down";
}) {
  return (
    <div
      className={cls(
        "rounded-lg border p-3",
        tone === "up"
          ? "border-up/20 bg-up/5"
          : "border-down/20 bg-down/5"
      )}
    >
      <div className="stat-label">{label}</div>
      <div className="mono mt-1 text-base font-semibold">{value}</div>
    </div>
  );
}

function Mini({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone?: "up" | "down";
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
