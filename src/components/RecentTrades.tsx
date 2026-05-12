import { useMemo } from "react";
import { generateTrades } from "../lib/mock";
import { cls, formatNumber } from "../lib/utils";

const MID = 82.45;

export default function RecentTrades() {
  const trades = useMemo(() => generateTrades(MID), []);

  return (
    <section className="card flex h-full flex-col">
      <div className="card-header">
        <h3 className="card-title">Recent Trades</h3>
        <span className="pill-neutral flex items-center gap-1.5">
          <span className="live-dot inline-block h-1.5 w-1.5 rounded-full bg-up" />
          Live
        </span>
      </div>

      <div className="grid grid-cols-3 px-4 pt-2 text-[11px] uppercase tracking-wider text-fg-dim">
        <span>Price</span>
        <span className="text-right">Size</span>
        <span className="text-right">Time</span>
      </div>

      <div className="max-h-[360px] overflow-y-auto px-2 pb-3">
        {trades.map((t) => {
          const d = new Date(t.t);
          const time = d.toLocaleTimeString("en-US", {
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
            hour12: false,
          });
          return (
            <div
              key={t.id}
              className="grid grid-cols-3 rounded-sm px-2 py-[3px] text-[12px] hover:bg-bg-700/40"
            >
              <span
                className={cls(
                  "mono",
                  t.side === "buy" ? "text-up" : "text-down"
                )}
              >
                {t.price.toFixed(2)}
              </span>
              <span className="mono text-right text-fg">
                {formatNumber(t.size, 0)}
              </span>
              <span className="mono text-right text-fg-muted">{time}</span>
            </div>
          );
        })}
      </div>
    </section>
  );
}
