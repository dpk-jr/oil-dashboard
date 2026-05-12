import { instruments, type InstrumentId } from "../lib/mock";
import { cls, formatPercent, formatPrice } from "../lib/utils";
import { useMarket } from "../lib/store";

const PRODUCT_IDS: InstrumentId[] = ["RBOB", "HO", "NG"];

export default function RefinedProducts() {
  const { priceMap, setInstrumentId, instrumentId } = useMarket();
  return (
    <section className="card flex h-full flex-col">
      <div className="card-header">
        <h3 className="card-title">Refined Products &amp; Gas</h3>
        <span className="pill-neutral">Live</span>
      </div>
      <div className="grid flex-1 grid-cols-1 divide-y divide-line">
        {PRODUCT_IDS.map((id) => {
          const meta = instruments[id];
          const p = priceMap[id];
          const pct = p?.changePct ?? 0;
          const up = pct >= 0;
          return (
            <button
              key={id}
              onClick={() => setInstrumentId(id)}
              className={cls(
                "grid grid-cols-[1fr_auto_auto] items-center gap-3 px-4 py-3 text-left hover:bg-bg-700/40",
                instrumentId === id && "bg-bg-700/50"
              )}
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-sm text-fg">{meta.name}</span>
                  <span className="pill-neutral">{meta.symbol}</span>
                </div>
                <div className="text-[11px] text-fg-muted">{meta.unit}</div>
              </div>
              <span className="mono text-right text-sm">
                ${formatPrice(p?.price ?? meta.basePrice, meta.tickSize)}
              </span>
              <span className={cls("mono min-w-[56px] text-right text-xs", up ? "text-up" : "text-down")}>
                {formatPercent(pct)}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
