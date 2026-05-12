import { useEffect, useMemo, useState } from "react";
import { generateTrades, instruments, type Trade } from "../lib/mock";
import { cls, formatNumber, formatPrice, uid } from "../lib/utils";
import { useInterval } from "../lib/hooks";
import { useMarket } from "../lib/store";

const MAX_ROWS = 40;

export default function RecentTrades() {
  const { instrumentId, priceMap, live } = useMarket();
  const meta = instruments[instrumentId];
  const mid = priceMap[instrumentId]?.price ?? meta.basePrice;

  const seedTrades = useMemo(
    () => generateTrades(mid, meta.tickSize),
    // Only seed on instrument change to avoid thrashing
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [instrumentId]
  );
  const [trades, setTrades] = useState<Trade[]>(seedTrades);

  useEffect(() => {
    setTrades(seedTrades);
  }, [seedTrades]);

  useInterval(
    () => {
      const side: "buy" | "sell" = Math.random() > 0.5 ? "buy" : "sell";
      const jitter = (Math.random() - 0.5) * meta.tickSize * 12;
      const size = Math.round(5 + Math.random() * 420);
      const newTrade: Trade = {
        id: uid("t"),
        t: Date.now(),
        price: mid + jitter,
        size,
        side,
      };
      setTrades((prev) => [newTrade, ...prev].slice(0, MAX_ROWS));
    },
    live ? 2200 : null
  );

  return (
    <section className="card flex h-full flex-col">
      <div className="card-header">
        <h3 className="card-title">Recent Trades</h3>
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
                {formatPrice(t.price, meta.tickSize)}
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
