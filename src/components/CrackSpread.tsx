import { crackSpreads } from "../lib/mock";
import { cls, formatNumber, formatSigned } from "../lib/utils";

export default function CrackSpread() {
  const max = Math.max(...crackSpreads.map((c) => Math.abs(c.value)));
  return (
    <section className="card flex h-full flex-col">
      <div className="card-header">
        <h3 className="card-title">Crack Spreads</h3>
        <span className="pill-neutral">$/bbl</span>
      </div>
      <div className="flex-1 divide-y divide-line">
        {crackSpreads.map((c) => {
          const pct = Math.min(100, (Math.abs(c.value) / max) * 100);
          const positive = c.value >= 0;
          const up = c.change1d >= 0;
          return (
            <div key={c.name} className="grid grid-cols-[1fr_80px_72px] items-center gap-3 px-4 py-2.5 text-[12px]">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-sm text-fg">{c.name}</span>
                </div>
                <div className="text-[11px] text-fg-muted">{c.hint}</div>
                <div className="mt-1 h-1 overflow-hidden rounded-full bg-bg-700">
                  <div
                    className={cls("h-full", positive ? "bg-up" : "bg-down")}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
              <span className={cls("mono text-right text-sm font-semibold", positive ? "text-up" : "text-down")}>
                ${formatNumber(c.value, 2)}
              </span>
              <span className={cls("mono text-right text-xs", up ? "text-up" : "text-down")}>
                {formatSigned(c.change1d, 2)}
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
}
