import { useMemo, useState } from "react";
import { generateOrderBook } from "../lib/mock";
import { cls, formatNumber } from "../lib/utils";

const MID = 82.45;
const GROUPINGS = [0.01, 0.05, 0.1, 0.5];

export default function OrderBook() {
  const [grouping, setGrouping] = useState<number>(0.01);
  const { bids, asks } = useMemo(() => generateOrderBook(MID), []);

  const maxTotal = Math.max(
    bids[bids.length - 1]?.total ?? 1,
    asks[asks.length - 1]?.total ?? 1
  );

  const bestBid = bids[0]?.price ?? MID;
  const bestAsk = asks[0]?.price ?? MID;
  const spread = +(bestAsk - bestBid).toFixed(2);
  const spreadBps = ((spread / MID) * 10_000).toFixed(1);

  return (
    <section className="card flex h-full flex-col">
      <div className="card-header">
        <div className="flex items-center gap-2">
          <h3 className="card-title">Order Book</h3>
          <span className="pill-neutral">CL1!</span>
        </div>
        <div className="flex items-center rounded-md border border-line bg-bg-800 p-0.5">
          {GROUPINGS.map((g) => (
            <button
              key={g}
              className={cls("tab", grouping === g && "tab-active")}
              onClick={() => setGrouping(g)}
            >
              {g.toFixed(2)}
            </button>
          ))}
        </div>
      </div>

      {/* Column headers */}
      <div className="grid grid-cols-3 px-4 pt-2 text-[11px] uppercase tracking-wider text-fg-dim">
        <span>Price (USD)</span>
        <span className="text-right">Size (bbl)</span>
        <span className="text-right">Total</span>
      </div>

      {/* Asks (top, reversed so lowest ask sits just above spread) */}
      <div className="flex flex-col-reverse px-2 pb-1">
        {asks.map((r) => {
          const pct = (r.total / maxTotal) * 100;
          return (
            <Row
              key={`ask-${r.price}`}
              side="ask"
              price={r.price}
              size={r.size}
              total={r.total}
              pct={pct}
            />
          );
        })}
      </div>

      {/* Spread */}
      <div className="mx-3 my-1 flex items-center justify-between rounded-md bg-bg-700/60 px-3 py-1.5 text-xs">
        <span className="text-fg-muted">Spread</span>
        <span className="mono">{formatNumber(spread, 2)}</span>
        <span className="text-fg-dim">{spreadBps} bps</span>
      </div>

      {/* Bids */}
      <div className="px-2 pb-3">
        {bids.map((r) => {
          const pct = (r.total / maxTotal) * 100;
          return (
            <Row
              key={`bid-${r.price}`}
              side="bid"
              price={r.price}
              size={r.size}
              total={r.total}
              pct={pct}
            />
          );
        })}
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
}: {
  side: "bid" | "ask";
  price: number;
  size: number;
  total: number;
  pct: number;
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
          "mono z-10",
          side === "bid" ? "text-up" : "text-down"
        )}
      >
        {price.toFixed(2)}
      </span>
      <span className="mono z-10 text-right text-fg">
        {formatNumber(size, 0)}
      </span>
      <span className="mono z-10 text-right text-fg-muted">
        {formatNumber(total, 0)}
      </span>
    </div>
  );
}
