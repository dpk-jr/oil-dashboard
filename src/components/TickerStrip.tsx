import { tickerAssets } from "../lib/mock";
import { formatPercent } from "../lib/utils";

export default function TickerStrip() {
  const items = [...tickerAssets, ...tickerAssets]; // duplicate for seamless loop
  return (
    <div className="relative overflow-hidden border-b border-line bg-bg-800/60">
      <div className="marquee-track flex min-w-max gap-6 whitespace-nowrap py-2 pl-4">
        {items.map((a, i) => {
          const up = a.change24h >= 0;
          return (
            <div
              key={`${a.symbol}-${i}`}
              className="flex items-center gap-2 text-xs"
            >
              <span className="text-fg-muted">{a.symbol}</span>
              <span className="mono text-fg">
                {a.price.toLocaleString("en-US", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </span>
              <span className={up ? "text-up" : "text-down"}>
                {formatPercent(a.change24h)}
              </span>
              <span className="text-fg-dim">·</span>
            </div>
          );
        })}
      </div>
      {/* fade edges */}
      <div className="pointer-events-none absolute inset-y-0 left-0 w-10 bg-gradient-to-r from-bg-900 to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-bg-900 to-transparent" />
    </div>
  );
}
