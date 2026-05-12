import { geopoliticalEvents } from "../lib/mock";
import { cls } from "../lib/utils";

export default function GeopoliticsMap() {
  return (
    <section className="card flex h-full flex-col">
      <div className="card-header">
        <h3 className="card-title">Geopolitical Risk</h3>
        <span className="pill-neutral">Live watch</span>
      </div>

      {/* Simplified stylized map (SVG) with risk pins */}
      <div className="relative border-b border-line bg-bg-800/40 p-2">
        <svg viewBox="0 0 100 60" className="h-[160px] w-full">
          <rect x="0" y="0" width="100" height="60" fill="#0b0f16" />
          {/* Rough landmasses as abstract blobs */}
          <g fill="#141923" stroke="#1e2433" strokeWidth="0.3">
            <path d="M5 20 Q15 10 30 14 Q40 10 48 18 Q42 30 30 34 Q15 38 8 30 Z" />
            <path d="M50 10 Q65 8 78 14 Q92 20 90 34 Q82 42 72 38 Q58 42 52 32 Q46 22 50 10 Z" />
            <path d="M20 40 Q32 42 40 52 Q30 58 22 55 Q14 52 20 40 Z" />
            <path d="M60 46 Q72 44 80 50 Q80 58 70 56 Q62 54 60 46 Z" />
          </g>
          {geopoliticalEvents.map((e) => {
            const r = 1 + (e.score / 10) * 2.2;
            const color =
              e.impact === "bullish"
                ? "#ef4444"
                : e.impact === "bearish"
                ? "#22c55e"
                : "#f59e0b";
            return (
              <g key={e.country}>
                <circle
                  cx={e.coords[0]}
                  cy={e.coords[1]}
                  r={r + 2}
                  fill={color}
                  opacity={0.15}
                />
                <circle
                  cx={e.coords[0]}
                  cy={e.coords[1]}
                  r={r}
                  fill={color}
                  opacity={0.8}
                >
                  <title>{`${e.country}: ${e.headline}`}</title>
                </circle>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="flex-1 divide-y divide-line overflow-y-auto">
        {geopoliticalEvents
          .slice()
          .sort((a, b) => b.score - a.score)
          .map((e) => (
            <div key={e.country} className="px-4 py-2.5 text-[12px]">
              <div className="flex items-center justify-between gap-2">
                <span className="text-fg">{e.country}</span>
                <span className={cls("pill", toneClasses(e.impact))}>
                  {e.impact}
                </span>
                <span className="mono ml-auto text-xs text-fg">
                  {e.score.toFixed(1)}
                  <span className="text-fg-dim">/10</span>
                </span>
              </div>
              <div className="truncate text-[11px] text-fg-muted">
                {e.region} · {e.headline}
              </div>
              <div className="mt-1 h-1 overflow-hidden rounded-full bg-bg-700">
                <div
                  className="h-full"
                  style={{
                    width: `${(e.score / 10) * 100}%`,
                    background:
                      e.impact === "bullish"
                        ? "#ef4444"
                        : e.impact === "bearish"
                        ? "#22c55e"
                        : "#f59e0b",
                  }}
                />
              </div>
            </div>
          ))}
      </div>
    </section>
  );
}

function toneClasses(impact: "bullish" | "bearish" | "mixed") {
  // Note: bullish for oil price = red on chart colors; we keep pill colors matching bias.
  if (impact === "bullish") return "bg-down/10 text-down border border-down/20";
  if (impact === "bearish") return "bg-up/10 text-up border border-up/20";
  return "bg-brand/10 text-brand border border-brand/20";
}
