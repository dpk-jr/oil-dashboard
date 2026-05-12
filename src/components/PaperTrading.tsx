import { useMemo, useState } from "react";
import { RefreshCw } from "lucide-react";
import { instruments } from "../lib/mock";
import {
  cls,
  formatCompactUSD,
  formatNumber,
  formatPrice,
  formatSigned,
} from "../lib/utils";
import { CONTRACT_MULTIPLIER, useMarket } from "../lib/store";

export default function PaperTrading() {
  const {
    instrumentId,
    priceMap,
    balanceUsd,
    positions,
    orderHistory,
    placeOrder,
    resetPaper,
  } = useMarket();
  const meta = instruments[instrumentId];
  const price = priceMap[instrumentId]?.price ?? meta.basePrice;
  const mult = CONTRACT_MULTIPLIER[instrumentId];

  const [qty, setQty] = useState<number>(1);
  const [flash, setFlash] = useState<{ ok: boolean; msg: string } | null>(null);

  const unrealized = useMemo(
    () =>
      positions.reduce((s, p) => {
        if (!p.qty) return s;
        const live = priceMap[p.instrument]?.price ?? p.avgPrice;
        const m = CONTRACT_MULTIPLIER[p.instrument];
        return s + Math.sign(p.qty) * (live - p.avgPrice) * Math.abs(p.qty) * m;
      }, 0),
    [positions, priceMap]
  );
  const realized = positions.reduce((s, p) => s + p.realizedPnlUsd, 0);
  const equity = balanceUsd + unrealized;

  function trade(side: "buy" | "sell") {
    const res = placeOrder(side, instrumentId, qty);
    setFlash({ ok: res.ok, msg: res.ok ? `${side.toUpperCase()} ${qty} ${instrumentId} @ $${formatPrice(price, meta.tickSize)}` : res.reason ?? "Order rejected" });
    window.setTimeout(() => setFlash(null), 2500);
  }

  const openPositions = positions.filter((p) => p.qty !== 0);

  return (
    <section className="card flex h-full flex-col">
      <div className="card-header">
        <h3 className="card-title">Paper Trading</h3>
        <button
          onClick={resetPaper}
          className="flex items-center gap-1 text-[11px] text-fg-muted hover:text-fg"
        >
          <RefreshCw className="h-3 w-3" /> Reset
        </button>
      </div>

      {/* Equity overview */}
      <div className="grid grid-cols-3 gap-2 border-b border-line p-4">
        <Metric label="Equity" value={formatCompactUSD(equity)} />
        <Metric
          label="Unrealized"
          value={`$${formatSigned(unrealized, 0)}`}
          tone={unrealized >= 0 ? "up" : "down"}
        />
        <Metric
          label="Realized"
          value={`$${formatSigned(realized, 0)}`}
          tone={realized >= 0 ? "up" : "down"}
        />
      </div>

      {/* Ticket */}
      <div className="grid gap-2 border-b border-line p-4 text-xs">
        <div className="flex items-center justify-between">
          <span className="text-fg-muted">Order ticket · {instrumentId}</span>
          <span className="mono text-fg">
            ${formatPrice(price, meta.tickSize)}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <label className="flex flex-1 items-center gap-2 rounded-md border border-line bg-bg-800 px-2">
            <span className="text-[11px] text-fg-muted">Qty</span>
            <input
              type="number"
              min={1}
              step={1}
              value={qty}
              onChange={(e) => setQty(Math.max(1, Math.floor(Number(e.target.value) || 1)))}
              className="w-full bg-transparent py-1.5 text-sm focus:outline-none"
            />
            <span className="text-[11px] text-fg-dim">contracts</span>
          </label>
          <span className="mono text-[11px] text-fg-muted">
            ≈ ${formatNumber((qty * price * mult) / 1000, 1)}k notional
          </span>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => trade("buy")}
            className="rounded-md bg-up/80 py-2 text-xs font-semibold text-bg-900 hover:bg-up"
          >
            BUY / LONG
          </button>
          <button
            onClick={() => trade("sell")}
            className="rounded-md bg-down/80 py-2 text-xs font-semibold text-bg-900 hover:bg-down"
          >
            SELL / SHORT
          </button>
        </div>
        {flash && (
          <div
            className={cls(
              "rounded-md px-2 py-1 text-[11px]",
              flash.ok
                ? "bg-up/10 text-up"
                : "bg-down/10 text-down"
            )}
          >
            {flash.msg}
          </div>
        )}
      </div>

      {/* Open positions */}
      <div className="border-b border-line">
        <div className="px-4 pt-2 text-[11px] uppercase tracking-wider text-fg-dim">
          Open Positions
        </div>
        {openPositions.length === 0 ? (
          <div className="px-4 py-4 text-xs text-fg-muted">No open positions.</div>
        ) : (
          <div className="px-2 pb-2">
            <div className="grid grid-cols-[60px_40px_1fr_1fr_1fr] gap-2 px-2 pt-1 text-[10px] uppercase tracking-wider text-fg-dim">
              <span>Sym</span>
              <span>Qty</span>
              <span className="text-right">Avg</span>
              <span className="text-right">Last</span>
              <span className="text-right">P&amp;L</span>
            </div>
            {openPositions.map((p) => {
              const m = instruments[p.instrument];
              const live = priceMap[p.instrument]?.price ?? p.avgPrice;
              const pnl =
                Math.sign(p.qty) *
                (live - p.avgPrice) *
                Math.abs(p.qty) *
                CONTRACT_MULTIPLIER[p.instrument];
              return (
                <div
                  key={p.instrument}
                  className="grid grid-cols-[60px_40px_1fr_1fr_1fr] gap-2 rounded px-2 py-1 text-[12px] hover:bg-bg-700/40"
                >
                  <span className="text-fg">{p.instrument}</span>
                  <span className={cls("mono", p.qty > 0 ? "text-up" : "text-down")}>
                    {p.qty > 0 ? `+${p.qty}` : p.qty}
                  </span>
                  <span className="mono text-right text-fg-muted">
                    {formatPrice(p.avgPrice, m.tickSize)}
                  </span>
                  <span className="mono text-right text-fg">
                    {formatPrice(live, m.tickSize)}
                  </span>
                  <span className={cls("mono text-right", pnl >= 0 ? "text-up" : "text-down")}>
                    ${formatSigned(pnl, 0)}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Recent orders */}
      <div className="flex-1 overflow-y-auto">
        <div className="px-4 pt-2 text-[11px] uppercase tracking-wider text-fg-dim">
          Recent Orders
        </div>
        {orderHistory.length === 0 ? (
          <div className="px-4 py-4 text-xs text-fg-muted">No orders yet.</div>
        ) : (
          <div className="px-2 pb-3">
            {orderHistory.slice(0, 20).map((o) => (
              <div
                key={o.id}
                className="grid grid-cols-[1fr_60px_60px_1fr] gap-2 rounded px-2 py-1 text-[12px] hover:bg-bg-700/40"
              >
                <span className="text-fg-muted">
                  {new Date(o.ts).toLocaleTimeString("en-US", { hour12: false })}
                </span>
                <span className={cls("mono", o.side === "buy" ? "text-up" : "text-down")}>
                  {o.side.toUpperCase()}
                </span>
                <span className="mono text-fg">{o.qty}× {o.instrument}</span>
                <span className="mono text-right text-fg">
                  ${formatPrice(o.price, instruments[o.instrument].tickSize)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

function Metric({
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
