import { Star } from "lucide-react";
import { instruments, type InstrumentId } from "../lib/mock";
import { cls, formatPercent, formatPrice } from "../lib/utils";
import { useMarket } from "../lib/store";

export default function MarketSelector() {
  const {
    instrumentId,
    setInstrumentId,
    priceMap,
    watchlist,
    toggleWatch,
  } = useMarket();

  const ids = Object.keys(instruments) as InstrumentId[];
  const watched = new Set(watchlist.map((w) => w.instrument));

  return (
    <section className="card flex h-full flex-col">
      <div className="card-header">
        <h3 className="card-title">Instruments</h3>
        <span className="pill-neutral">{ids.length} markets</span>
      </div>

      <div className="flex-1 overflow-y-auto p-2">
        {ids.map((id) => {
          const meta = instruments[id];
          const live = priceMap[id];
          const price = live?.price ?? meta.basePrice;
          const pct = live?.changePct ?? 0;
          const up = pct >= 0;
          const active = id === instrumentId;
          return (
            <button
              key={id}
              onClick={() => setInstrumentId(id)}
              className={cls(
                "group grid w-full grid-cols-[auto_1fr_auto_auto] items-center gap-3 rounded-lg px-3 py-2 text-left hover:bg-bg-700/50",
                active && "bg-bg-700/70"
              )}
            >
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  toggleWatch(id);
                }}
                aria-label={watched.has(id) ? "Unwatch" : "Watch"}
                className={cls(
                  "flex h-6 w-6 items-center justify-center rounded hover:bg-bg-700",
                  watched.has(id) ? "text-brand" : "text-fg-dim"
                )}
              >
                <Star className="h-3.5 w-3.5" fill={watched.has(id) ? "currentColor" : "none"} />
              </button>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium">{id}</span>
                  <span className="pill-neutral">{meta.symbol}</span>
                </div>
                <div className="truncate text-[11px] text-fg-muted">
                  {meta.name} · {meta.exchange}
                </div>
              </div>
              <div className="mono text-right text-sm">
                ${formatPrice(price, meta.tickSize)}
              </div>
              <div
                className={cls(
                  "mono min-w-[52px] text-right text-xs",
                  up ? "text-up" : "text-down"
                )}
              >
                {formatPercent(pct)}
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
