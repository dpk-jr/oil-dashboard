import type { ButtonHTMLAttributes } from "react";
import { Bell, Search, Settings, Star, Wallet } from "lucide-react";

export default function Header() {
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-bg-900/80 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-[1600px] items-center gap-4 px-4">
        {/* Logo */}
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-brand-500 to-brand-600 shadow-lg shadow-brand-600/30">
            <svg viewBox="0 0 24 24" className="h-4 w-4 text-bg-900" fill="currentColor">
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

        {/* Nav */}
        <nav className="ml-6 hidden items-center gap-1 md:flex">
          {["Markets", "Trade", "Analysis", "News", "Portfolio"].map((l, i) => (
            <button
              key={l}
              className={`tab ${i === 0 ? "tab-active" : ""}`}
            >
              {l}
            </button>
          ))}
        </nav>

        {/* Search */}
        <div className="ml-auto hidden w-72 items-center gap-2 rounded-lg border border-line bg-bg-800 px-3 py-1.5 text-sm text-fg-muted focus-within:border-brand/60 md:flex">
          <Search className="h-4 w-4" />
          <input
            placeholder="Search markets, news, symbols…"
            className="w-full bg-transparent placeholder:text-fg-dim focus:outline-none"
          />
          <kbd className="hidden rounded border border-line px-1.5 text-[10px] text-fg-dim md:inline">
            ⌘K
          </kbd>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1">
          <IconButton aria-label="Watchlist">
            <Star className="h-4 w-4" />
          </IconButton>
          <IconButton aria-label="Alerts">
            <Bell className="h-4 w-4" />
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
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...rest}
      className="inline-flex h-8 w-8 items-center justify-center rounded-md text-fg-muted hover:bg-bg-700 hover:text-fg"
    >
      {children}
    </button>
  );
}
