import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { instruments, type InstrumentId, type Timeframe } from "./mock";
import { useLocalStorage } from "./hooks";
import { mulberry32, uid } from "./utils";

/* ------------------------- Alerts ------------------------- */

export type AlertRule = {
  id: string;
  instrument: InstrumentId;
  direction: "above" | "below";
  price: number;
  note?: string;
  createdAt: number;
  triggeredAt?: number;
};

/* ------------------------- Paper trading ------------------------- */

export type PaperOrder = {
  id: string;
  ts: number;
  instrument: InstrumentId;
  side: "buy" | "sell";
  qty: number; // contracts (1 contract = 1000 bbl, UI convenience)
  price: number;
};

export type PaperPosition = {
  instrument: InstrumentId;
  qty: number; // +long / -short
  avgPrice: number;
  realizedPnlUsd: number;
};

/* ------------------------- Watchlist ------------------------- */

export type WatchItem = { instrument: InstrumentId; addedAt: number };

/* ------------------------- Context shape ------------------------- */

export type LivePrice = {
  price: number;
  change: number; // since startOfSession
  changePct: number;
  lastTickDir: "up" | "down" | "flat";
  sessionOpen: number;
};

type Ctx = {
  // market selection
  instrumentId: InstrumentId;
  setInstrumentId: (id: InstrumentId) => void;
  timeframe: Timeframe;
  setTimeframe: (tf: Timeframe) => void;

  // live ticking
  live: boolean;
  setLive: (v: boolean) => void;
  priceMap: Record<InstrumentId, LivePrice>;

  // watchlist
  watchlist: WatchItem[];
  toggleWatch: (id: InstrumentId) => void;

  // alerts
  alerts: AlertRule[];
  addAlert: (a: Omit<AlertRule, "id" | "createdAt" | "triggeredAt">) => void;
  removeAlert: (id: string) => void;

  // paper trading
  balanceUsd: number;
  positions: PaperPosition[];
  orderHistory: PaperOrder[];
  placeOrder: (
    side: "buy" | "sell",
    instrument: InstrumentId,
    qty: number
  ) => { ok: boolean; reason?: string };
  resetPaper: () => void;

  // ui
  commandOpen: boolean;
  setCommandOpen: (v: boolean) => void;
};

const MarketCtx = createContext<Ctx | null>(null);

const STARTING_BALANCE = 100_000;
const CONTRACT_MULTIPLIER: Record<InstrumentId, number> = {
  WTI: 1000,
  BRENT: 1000,
  DUBAI: 1000,
  WCS: 1000,
  NG: 10_000,
  RBOB: 42_000,
  HO: 42_000,
};

export function MarketProvider({ children }: { children: ReactNode }) {
  const [instrumentId, setInstrumentId] = useLocalStorage<InstrumentId>(
    "ct.instrument",
    "WTI"
  );
  const [timeframe, setTimeframe] = useLocalStorage<Timeframe>("ct.tf", "1D");
  const [live, setLive] = useLocalStorage<boolean>("ct.live", true);
  const [watchlist, setWatchlist] = useLocalStorage<WatchItem[]>("ct.watch", [
    { instrument: "WTI", addedAt: Date.now() },
    { instrument: "BRENT", addedAt: Date.now() },
    { instrument: "NG", addedAt: Date.now() },
  ]);
  const [alerts, setAlerts] = useLocalStorage<AlertRule[]>("ct.alerts", []);
  const [balanceUsd, setBalance] = useLocalStorage<number>(
    "ct.balance",
    STARTING_BALANCE
  );
  const [positions, setPositions] = useLocalStorage<PaperPosition[]>(
    "ct.positions",
    []
  );
  const [orderHistory, setOrderHistory] = useLocalStorage<PaperOrder[]>(
    "ct.orders",
    []
  );
  const [commandOpen, setCommandOpen] = useState(false);

  // Live price map, seeded from instrument base + tiny walk
  const [priceMap, setPriceMap] = useState<Record<InstrumentId, LivePrice>>(
    () => {
      const out = {} as Record<InstrumentId, LivePrice>;
      (Object.keys(instruments) as InstrumentId[]).forEach((id) => {
        const base = instruments[id].basePrice;
        out[id] = {
          price: base,
          sessionOpen: base * 0.995,
          change: base - base * 0.995,
          changePct: ((base - base * 0.995) / (base * 0.995)) * 100,
          lastTickDir: "flat",
        };
      });
      return out;
    }
  );

  // Ticking engine — one interval, walks every instrument. Respects `live` flag.
  const rndRef = useRef(mulberry32(Date.now() % 1e9));
  useEffect(() => {
    if (!live) return;
    const id = window.setInterval(() => {
      setPriceMap((prev) => {
        const next = { ...prev };
        (Object.keys(instruments) as InstrumentId[]).forEach((iid) => {
          const cur = prev[iid];
          const meta = instruments[iid];
          // Small mean-reverting walk around base price.
          const vol = Math.max(meta.tickSize, meta.basePrice * 0.0008);
          const drift =
            (meta.basePrice - cur.price) * 0.01 + (rndRef.current() - 0.5) * vol * 4;
          const nextPrice = Math.max(meta.tickSize, cur.price + drift);
          const dir: "up" | "down" | "flat" =
            nextPrice > cur.price
              ? "up"
              : nextPrice < cur.price
              ? "down"
              : "flat";
          const change = nextPrice - cur.sessionOpen;
          next[iid] = {
            price: nextPrice,
            sessionOpen: cur.sessionOpen,
            change,
            changePct: (change / cur.sessionOpen) * 100,
            lastTickDir: dir,
          };
        });
        return next;
      });
    }, 1500);
    return () => window.clearInterval(id);
  }, [live]);

  // Fire alerts when crossed (compare previous vs current price).
  const prevMapRef = useRef<Record<InstrumentId, number> | null>(null);
  useEffect(() => {
    const prev = prevMapRef.current;
    if (prev) {
      let changed = false;
      const updated = alerts.map((a) => {
        if (a.triggeredAt) return a;
        const before = prev[a.instrument];
        const now = priceMap[a.instrument]?.price;
        if (before === undefined || now === undefined) return a;
        const crossed =
          a.direction === "above"
            ? before < a.price && now >= a.price
            : before > a.price && now <= a.price;
        if (crossed) {
          changed = true;
          return { ...a, triggeredAt: Date.now() };
        }
        return a;
      });
      if (changed) setAlerts(updated);
    }
    const snapshot = {} as Record<InstrumentId, number>;
    (Object.keys(priceMap) as InstrumentId[]).forEach(
      (id) => (snapshot[id] = priceMap[id].price)
    );
    prevMapRef.current = snapshot;
    // we intentionally skip `alerts` from deps to avoid infinite loops
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [priceMap]);

  const toggleWatch = useCallback(
    (id: InstrumentId) => {
      setWatchlist((prev) =>
        prev.some((w) => w.instrument === id)
          ? prev.filter((w) => w.instrument !== id)
          : [...prev, { instrument: id, addedAt: Date.now() }]
      );
    },
    [setWatchlist]
  );

  const addAlert = useCallback<Ctx["addAlert"]>(
    (a) =>
      setAlerts((prev) => [
        { ...a, id: uid("alert"), createdAt: Date.now() },
        ...prev,
      ]),
    [setAlerts]
  );

  const removeAlert = useCallback<Ctx["removeAlert"]>(
    (id) => setAlerts((prev) => prev.filter((a) => a.id !== id)),
    [setAlerts]
  );

  const placeOrder = useCallback<Ctx["placeOrder"]>(
    (side, instrument, qty) => {
      if (qty <= 0) return { ok: false, reason: "Quantity must be > 0" };
      const price = priceMap[instrument]?.price;
      if (!price) return { ok: false, reason: "No live price" };
      const mult = CONTRACT_MULTIPLIER[instrument];
      const notional = price * qty * mult;

      // Simple margin model: require 10% of notional in free balance to open.
      const requiredMargin = notional * 0.1;
      if (requiredMargin > balanceUsd) {
        return { ok: false, reason: "Insufficient margin" };
      }

      const signedQty = side === "buy" ? qty : -qty;
      const existing = positions.find((p) => p.instrument === instrument);
      let nextPositions: PaperPosition[];
      let realizedDelta = 0;

      if (!existing) {
        nextPositions = [
          ...positions,
          {
            instrument,
            qty: signedQty,
            avgPrice: price,
            realizedPnlUsd: 0,
          },
        ];
      } else {
        // Same direction: average up. Opposite: realize pnl on the closed portion.
        const sameDir = Math.sign(existing.qty) === Math.sign(signedQty);
        if (sameDir || existing.qty === 0) {
          const newQty = existing.qty + signedQty;
          const newAvg =
            (existing.avgPrice * Math.abs(existing.qty) +
              price * Math.abs(signedQty)) /
            Math.max(1, Math.abs(newQty));
          nextPositions = positions.map((p) =>
            p.instrument === instrument
              ? { ...p, qty: newQty, avgPrice: newAvg }
              : p
          );
        } else {
          const closingQty = Math.min(Math.abs(signedQty), Math.abs(existing.qty));
          const closedSign = Math.sign(existing.qty);
          realizedDelta =
            closedSign * (price - existing.avgPrice) * closingQty * mult;
          const remaining = existing.qty + signedQty;
          if (remaining === 0) {
            nextPositions = positions.map((p) =>
              p.instrument === instrument
                ? {
                    ...p,
                    qty: 0,
                    avgPrice: 0,
                    realizedPnlUsd: p.realizedPnlUsd + realizedDelta,
                  }
                : p
            );
          } else if (Math.sign(remaining) !== closedSign) {
            // flipped — new avg is current price for the remainder
            nextPositions = positions.map((p) =>
              p.instrument === instrument
                ? {
                    ...p,
                    qty: remaining,
                    avgPrice: price,
                    realizedPnlUsd: p.realizedPnlUsd + realizedDelta,
                  }
                : p
            );
          } else {
            nextPositions = positions.map((p) =>
              p.instrument === instrument
                ? {
                    ...p,
                    qty: remaining,
                    realizedPnlUsd: p.realizedPnlUsd + realizedDelta,
                  }
                : p
            );
          }
        }
      }

      setPositions(nextPositions);
      setOrderHistory((prev) => [
        { id: uid("ord"), ts: Date.now(), instrument, side, qty, price },
        ...prev,
      ]);
      setBalance((b) => b + realizedDelta);
      return { ok: true };
    },
    [priceMap, balanceUsd, positions, setBalance, setOrderHistory, setPositions]
  );

  const resetPaper = useCallback(() => {
    setPositions([]);
    setOrderHistory([]);
    setBalance(STARTING_BALANCE);
  }, [setBalance, setOrderHistory, setPositions]);

  const value = useMemo<Ctx>(
    () => ({
      instrumentId,
      setInstrumentId,
      timeframe,
      setTimeframe,
      live,
      setLive,
      priceMap,
      watchlist,
      toggleWatch,
      alerts,
      addAlert,
      removeAlert,
      balanceUsd,
      positions,
      orderHistory,
      placeOrder,
      resetPaper,
      commandOpen,
      setCommandOpen,
    }),
    [
      instrumentId,
      setInstrumentId,
      timeframe,
      setTimeframe,
      live,
      setLive,
      priceMap,
      watchlist,
      toggleWatch,
      alerts,
      addAlert,
      removeAlert,
      balanceUsd,
      positions,
      orderHistory,
      placeOrder,
      resetPaper,
      commandOpen,
    ]
  );

  return <MarketCtx.Provider value={value}>{children}</MarketCtx.Provider>;
}

export function useMarket() {
  const ctx = useContext(MarketCtx);
  if (!ctx) throw new Error("useMarket must be used within <MarketProvider>");
  return ctx;
}

export { CONTRACT_MULTIPLIER };
