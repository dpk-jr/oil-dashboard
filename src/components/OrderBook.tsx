import { useMemo, useState } from "react";
import { generateOrderBook, instruments } from "../lib/mock";
import { cls, formatNumber, formatPrice } from "../lib/utils";
import { useMarket } from "../lib/store";

const GROUPING_MULTIPLIERS = [1, 5, 10, 50];

export default function OrderBook() {
  const { instrumentId, priceMap } = useMarket();
  const meta = instruments[instrumentId];
  const mid = priceMap[instrumentId]?.price ?? meta.basePrice;
  const [grouping, setGrouping] = useState<number>(1);

  const { bids, asks } = useMemo(
    () => generateOrderBook(mid, meta.tickSize, grouping),
    [mid, meta.tickSize, grouping]
  );

  const maxTotal = Math.max(
    bids[bids.length - 1]?.total ?? 1,
    asks[asks.length - 1]?.total ?? 1
  );

  const bestBid = bids[0]?.price ?? mid;
  const bestAsk = asks[0]?.price ?? mid;
  const spread = bestAsk - bestBid;
  const spreadBps = mid > 0 ? ((spread / mid) * 10_000).toFixed(1) : "0.0";

  // Liquidity imbalance as visual bar (bids vs asks total)
  const bidLiq = bids[bids.length - 1]?.total ?? 0;
  const askLiq = asks[asks.length - 1]?.total ?? 0;
  const totalLiq = Math.max(1, bidLiq + askLiq);
  const bidPct = (bidLiq / totalLiq) * 100;

  return (
    <section className="card flex h-full flex-col">
      <div className="card-header">
        <div className="flex items-center gap-2">
          <h3 className="card-title">Order Book</h3>
          <span className="pill-neutral">{meta.symbol}</span>
        </div>
        <div className="flex items-center rounded-md border border-line bg-bg-800 p-0.5">
          {GROUPING_MULTIPLIERS.map((m) => (
            <button
              key={m}
              className={cls("tab", grouping === m && "tab-active")}
              onClick={() => setGrouping(m)}
            >
              ×{m}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-3 px-4 pt-2 text-[11px] uppercase tracking-wider text-fg-dim">
        <span>Price</span>
        <span className="text-right">Size</span>
        <span className="text-right">Total</span>
      </div>

      <div className="flex flex-col-reverse px-2 pb-1">
        {asks.map((r, i) => (
          <Row
            key={`ask-${i}`}
            side="ask"
            price={r.price}
            size={r.size}
            total={r.total}
            pct={(r.total / maxTotal) * 100}
            tickSize={meta.tickSize}
          />
        ))}
      </div>

      <div className="mx-3 my-1 flex items-center justify-between rounded-md bg-bg-700/60 px-3 py-1.5 text-xs">
        <span className="text-fg-muted">Spread</span>
        <span className="mono">{formatPrice(spread, meta.tickSize)}</span>
        <span className="text-fg-dim">{spreadBps} bps</span>
      </div>

      <div className="px-2 pb-2">
        {bids.map((r, i) => (
          <Row
            key={`bid-${i}`}
            side="bid"
            price={r.price}
            size={r.size}
            total={r.total}
            pct={(r.total / maxTotal) * 100}
            tickSize={meta.tickSize}
          />
        ))}
      </div>

      {/* Liquidity imbalance */}
      <div className="border-t border-line px-4 py-2">
        <div className="mb-1 flex items-center justify-between text-[11px] text-fg-muted">
          <span>Liquidity (bids / asks)</span>
          <span className="mono">
            {bidPct.toFixed(0)}% / {(100 - bidPct).toFixed(0)}%
          </span>
        </div>
        <div className="flex h-1.5 overflow-hidden rounded-full bg-bg-700">
          <div className="bg-up" style={{ width: `${bidPct}%` }} />
          <div className="bg-down" style={{ width: `${100 - bidPct}%` }} />
        </div>
      </div>
    </section>
  );
}

function Row({
  side,
  price,
  size,
  total,
  pct,
  tickSize,
}: {
  side: "bid" | "ask";
  price: number;
  size: number;
  total: number;
  pct: number;
  tickSize: number;
}) {
  return (
    <div className="relative grid grid-cols-3 rounded-sm px-2 py-[3px] text-[12px] hover:bg-bg-700/40">
      <div
        className={cls(
          "pointer-events-none absolute inset-y-0 right-0",
          side === "bid" ? "bg-up/10" : "bg-down/10"
        )}
        style={{ width: `${pct}%` }}
      />
      <span
        className={cls(
          "mono relative z-10",
          side === "bid" ? "text-up" : "text-down"
        )}
      >
        {formatPrice(price, tickSize)}
      </span>
      <span className="mono relative z-10 text-right text-fg">
        {formatNumber(size, 0)}
      </span>
      <span className="mono relative z-10 text-right text-fg-muted">
        {formatNumber(total, 0)}
      </span>
    </div>
  );
}
