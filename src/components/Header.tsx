import { useMemo, useState, type ButtonHTMLAttributes } from "react";
import { Bell, Search, Settings, Wallet } from "lucide-react";
import { useMarket } from "../lib/store";
import { cls } from "../lib/utils";

type NavKey = "Markets" | "Trade" | "Analysis" | "News" | "Portfolio";

export default function Header() {
  const { alerts, setCommandOpen, balanceUsd, positions, priceMap } = useMarket();
  const [nav, setNav] = useState<NavKey>("Markets");

  const activeAlerts = useMemo(
    () => alerts.filter((a) => !a.triggeredAt).length,
    [alerts]
  );

  const equity = useMemo(() => {
    // balance + unrealized PnL from open positions (rough)
    let u = 0;
    positions.forEach((p) => {
      if (!p.qty) return;
      const live = priceMap[p.instrument]?.price ?? p.avgPrice;
      const mult = 1000; // UI-level estimate, real value in store
      u += Math.sign(p.qty) * (live - p.avgPrice) * Math.abs(p.qty) * mult;
    });
    return balanceUsd + u;
  }, [balanceUsd, positions, priceMap]);

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-bg-900/80 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-[1600px] items-center gap-4 px-4">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-brand-500 to-brand-600 shadow-lg shadow-brand-600/30">
            <svg
              viewBox="0 0 24 24"
              className="h-4 w-4 text-bg-900"
              fill="currentColor"
            >
              <path d="M12 2c3 4 6 7.5 6 11a6 6 0 1 1-12 0c0-3.5 3-7 6-11z" />
            </svg>
          </div>
          <div className="leading-tight">
            <div className="text-sm font-semibold">Crude Terminal</div>
            <div className="text-[10px] uppercase tracking-wider text-fg-dim">
              Oil Markets · Live
            </div>
          </div>
        </div>

        <nav className="ml-6 hidden items-center gap-1 md:flex">
          {(["Markets", "Trade", "Analysis", "News", "Portfolio"] as NavKey[]).map(
            (l) => (
              <button
                key={l}
                className={cls("tab", nav === l && "tab-active")}
                onClick={() => setNav(l)}
              >
                {l}
              </button>
            )
          )}
        </nav>

        <button
          onClick={() => setCommandOpen(true)}
          className="ml-auto hidden w-72 items-center gap-2 rounded-lg border border-line bg-bg-800 px-3 py-1.5 text-sm text-fg-muted hover:border-brand/60 md:flex"
        >
          <Search className="h-4 w-4" />
          <span className="flex-1 text-left">Search markets, news…</span>
          <kbd className="rounded border border-line px-1.5 text-[10px] text-fg-dim">
            ⌘K
          </kbd>
        </button>

        {/* Paper-trade equity readout */}
        <div className="ml-auto hidden items-center gap-2 rounded-md border border-line bg-bg-800 px-3 py-1 text-[11px] md:ml-0 md:flex">
          <span className="text-fg-dim">Equity</span>
          <span className="mono text-fg">
            ${equity.toLocaleString("en-US", { maximumFractionDigits: 0 })}
          </span>
        </div>

        <div className="flex items-center gap-1">
          <IconButton aria-label="Alerts" className="relative">
            <Bell className="h-4 w-4" />
            {activeAlerts > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-brand px-1 text-[9px] font-bold text-bg-900">
                {activeAlerts}
              </span>
            )}
          </IconButton>
          <IconButton aria-label="Settings">
            <Settings className="h-4 w-4" />
          </IconButton>
          <button className="ml-1 inline-flex items-center gap-2 rounded-lg bg-brand px-3 py-1.5 text-xs font-semibold text-bg-900 hover:bg-brand-600">
            <Wallet className="h-4 w-4" />
            Connect
          </button>
        </div>
      </div>
    </header>
  );
}

function IconButton({
  children,
  className,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...rest}
      className={cls(
        "inline-flex h-8 w-8 items-center justify-center rounded-md text-fg-muted hover:bg-bg-700 hover:text-fg",
        className
      )}
    >
      {children}
    </button>
  );
}
