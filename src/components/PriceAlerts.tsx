import { useState, type FormEvent } from "react";
import { Bell, BellOff, Trash2 } from "lucide-react";
import { instruments } from "../lib/mock";
import { cls, formatPrice, timeAgo } from "../lib/utils";
import { useMarket } from "../lib/store";

export default function PriceAlerts() {
  const { alerts, addAlert, removeAlert, instrumentId, priceMap } = useMarket();
  const meta = instruments[instrumentId];
  const livePrice = priceMap[instrumentId]?.price ?? meta.basePrice;

  const [direction, setDirection] = useState<"above" | "below">("above");
  const [price, setPrice] = useState<string>(livePrice.toFixed(2));
  const [note, setNote] = useState<string>("");

  const activeAlerts = alerts.filter((a) => !a.triggeredAt);
  const triggered = alerts.filter((a) => !!a.triggeredAt).slice(0, 5);

  function submit(e: FormEvent) {
    e.preventDefault();
    const n = Number(price);
    if (!Number.isFinite(n) || n <= 0) return;
    addAlert({
      instrument: instrumentId,
      direction,
      price: n,
      note: note.trim() || undefined,
    });
    setNote("");
  }

  return (
    <section className="card flex h-full flex-col">
      <div className="card-header">
        <div className="flex items-center gap-2">
          <Bell className="h-4 w-4 text-fg-muted" />
          <h3 className="card-title">Price Alerts</h3>
        </div>
        <span className="pill-neutral">
          {activeAlerts.length} active · {triggered.length} recent
        </span>
      </div>

      <form onSubmit={submit} className="grid gap-2 border-b border-line p-4 text-sm">
        <div className="grid grid-cols-2 gap-2">
          <DirectionToggle value={direction} onChange={setDirection} />
          <div className="flex items-center rounded-md border border-line bg-bg-800 px-2">
            <span className="mr-2 text-xs text-fg-muted">$</span>
            <input
              type="number"
              step="any"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className="w-full bg-transparent py-1.5 text-sm focus:outline-none"
            />
          </div>
        </div>
        <input
          type="text"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder={`Note (optional) · current: $${formatPrice(livePrice, meta.tickSize)}`}
          className="rounded-md border border-line bg-bg-800 px-3 py-1.5 text-xs placeholder:text-fg-dim focus:outline-none"
        />
        <button
          type="submit"
          className="rounded-md bg-brand px-3 py-1.5 text-xs font-semibold text-bg-900 hover:bg-brand-600"
        >
          Create alert on {instrumentId}
        </button>
      </form>

      <div className="flex-1 divide-y divide-line overflow-y-auto">
        {alerts.length === 0 && (
          <div className="px-4 py-8 text-center text-sm text-fg-muted">
            <BellOff className="mx-auto mb-2 h-5 w-5" />
            No alerts yet.
          </div>
        )}
        {alerts.map((a) => {
          const m = instruments[a.instrument];
          const p = priceMap[a.instrument]?.price ?? m.basePrice;
          const dist =
            a.direction === "above" ? a.price - p : p - a.price;
          const distPct = (Math.abs(dist) / Math.max(1, p)) * 100;
          return (
            <div key={a.id} className="flex items-center gap-3 px-4 py-2 text-[12px]">
              <span
                className={cls(
                  "pill",
                  a.direction === "above"
                    ? "bg-up/10 text-up border border-up/20"
                    : "bg-down/10 text-down border border-down/20"
                )}
              >
                {a.direction === "above" ? "↑" : "↓"} {a.instrument}
              </span>
              <span className="mono">
                ${formatPrice(a.price, m.tickSize)}
              </span>
              <span className="text-fg-muted">
                {a.triggeredAt
                  ? `Triggered ${timeAgo(new Date(a.triggeredAt).toISOString())}`
                  : `Δ ${distPct.toFixed(2)}% away`}
              </span>
              {a.note && (
                <span className="truncate text-[11px] text-fg-dim">
                  · {a.note}
                </span>
              )}
              <button
                onClick={() => removeAlert(a.id)}
                aria-label="Delete alert"
                className="ml-auto flex h-6 w-6 items-center justify-center rounded text-fg-dim hover:bg-bg-700 hover:text-down"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
}

function DirectionToggle({
  value,
  onChange,
}: {
  value: "above" | "below";
  onChange: (v: "above" | "below") => void;
}) {
  return (
    <div className="flex items-center rounded-md border border-line bg-bg-800 p-0.5">
      {(["above", "below"] as const).map((d) => (
        <button
          key={d}
          type="button"
          onClick={() => onChange(d)}
          className={cls(
            "flex-1 rounded px-2 py-1.5 text-xs font-medium",
            value === d
              ? d === "above"
                ? "bg-up/20 text-up"
                : "bg-down/20 text-down"
              : "text-fg-muted hover:bg-bg-700"
          )}
        >
          {d === "above" ? "Above" : "Below"}
        </button>
      ))}
    </div>
  );
}
