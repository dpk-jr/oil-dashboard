import { useMemo, useState } from "react";
import { ExternalLink, Newspaper } from "lucide-react";
import { newsItems, type NewsItem } from "../lib/mock";
import { cls, timeAgo } from "../lib/utils";

type Filter = "All" | NewsItem["tag"];
const FILTERS: Filter[] = [
  "All",
  "OPEC",
  "US",
  "Geopolitics",
  "Inventory",
  "Demand",
  "Macro",
];

export default function NewsPanel() {
  const [filter, setFilter] = useState<Filter>("All");

  const items = useMemo(
    () =>
      filter === "All"
        ? newsItems
        : newsItems.filter((n) => n.tag === filter),
    [filter]
  );

  return (
    <section className="card flex h-full flex-col">
      <div className="card-header">
        <div className="flex items-center gap-2">
          <Newspaper className="h-4 w-4 text-fg-muted" />
          <h3 className="card-title">Market News</h3>
        </div>
        <span className="pill-neutral">{items.length} stories</span>
      </div>

      <div className="flex flex-wrap gap-1 border-b border-line px-3 py-2">
        {FILTERS.map((f) => (
          <button
            key={f}
            className={cls("tab", filter === f && "tab-active")}
            onClick={() => setFilter(f)}
          >
            {f}
          </button>
        ))}
      </div>

      <div className="max-h-[420px] divide-y divide-line overflow-y-auto">
        {items.map((n) => (
          <a
            key={n.id}
            href={n.url}
            target="_blank"
            rel="noreferrer noopener"
            className="group flex gap-3 px-4 py-3 hover:bg-bg-700/40"
          >
            <SentimentDot sentiment={n.sentiment} />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 text-[11px] text-fg-muted">
                <span>{n.source}</span>
                <span>·</span>
                <span>{timeAgo(n.publishedAt)}</span>
                <span className="pill-neutral ml-auto">{n.tag}</span>
              </div>
              <div className="mt-1 line-clamp-2 text-[13px] leading-snug text-fg group-hover:text-brand">
                {n.title}
              </div>
            </div>
            <ExternalLink className="mt-1 h-3.5 w-3.5 flex-shrink-0 text-fg-dim opacity-0 group-hover:opacity-100" />
          </a>
        ))}
        {items.length === 0 && (
          <div className="px-4 py-8 text-center text-sm text-fg-muted">
            No news for this filter.
          </div>
        )}
      </div>
    </section>
  );
}

function SentimentDot({ sentiment }: { sentiment: NewsItem["sentiment"] }) {
  const color =
    sentiment === "bullish"
      ? "bg-up"
      : sentiment === "bearish"
      ? "bg-down"
      : "bg-fg-muted";
  const title =
    sentiment === "bullish"
      ? "Bullish"
      : sentiment === "bearish"
      ? "Bearish"
      : "Neutral";
  return (
    <span
      title={title}
      className={cls("mt-1.5 h-2 w-2 flex-shrink-0 rounded-full", color)}
    />
  );
}
