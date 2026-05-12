import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, Search } from "lucide-react";
import { instruments, newsItems, type InstrumentId } from "../lib/mock";
import { cls, timeAgo } from "../lib/utils";
import { useMarket } from "../lib/store";

type Item =
  | { kind: "market"; id: InstrumentId; title: string; subtitle: string }
  | { kind: "news"; id: string; title: string; subtitle: string; url: string }
  | { kind: "action"; id: string; title: string; subtitle: string; run: () => void };

export default function CommandPalette() {
  const {
    commandOpen,
    setCommandOpen,
    setInstrumentId,
    setLive,
    live,
    resetPaper,
  } = useMarket();
  const [q, setQ] = useState("");
  const [cursor, setCursor] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (commandOpen) {
      setQ("");
      setCursor(0);
      // focus after mount
      setTimeout(() => inputRef.current?.focus(), 0);
    }
  }, [commandOpen]);

  const items = useMemo<Item[]>(() => {
    const markets: Item[] = (Object.keys(instruments) as InstrumentId[]).map(
      (id) => ({
        kind: "market",
        id,
        title: `${id} · ${instruments[id].name}`,
        subtitle: `${instruments[id].symbol} · ${instruments[id].exchange}`,
      })
    );
    const news: Item[] = newsItems.map((n) => ({
      kind: "news",
      id: n.id,
      title: n.title,
      subtitle: `${n.source} · ${timeAgo(n.publishedAt)}`,
      url: n.url,
    }));
    const actions: Item[] = [
      {
        kind: "action",
        id: "toggle-live",
        title: live ? "Pause live ticks" : "Resume live ticks",
        subtitle: "Toggle simulated price streaming",
        run: () => setLive(!live),
      },
      {
        kind: "action",
        id: "reset-paper",
        title: "Reset paper trading account",
        subtitle: "Restore starting balance, flatten positions",
        run: () => resetPaper(),
      },
    ];
    const all = [...markets, ...actions, ...news];
    const needle = q.trim().toLowerCase();
    if (!needle) return all.slice(0, 20);
    return all
      .filter((i) =>
        (i.title + " " + i.subtitle).toLowerCase().includes(needle)
      )
      .slice(0, 20);
  }, [q, live, setLive, resetPaper]);

  useEffect(() => setCursor(0), [q]);

  function run(item: Item) {
    if (item.kind === "market") {
      setInstrumentId(item.id);
      setCommandOpen(false);
    } else if (item.kind === "news") {
      window.open(item.url, "_blank", "noopener,noreferrer");
      setCommandOpen(false);
    } else if (item.kind === "action") {
      item.run();
      setCommandOpen(false);
    }
  }

  if (!commandOpen) return null;

  return (
    <div
      role="dialog"
      aria-label="Command palette"
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 p-4 pt-24 backdrop-blur-sm"
      onClick={() => setCommandOpen(false)}
    >
      <div
        className="w-full max-w-xl overflow-hidden rounded-xl border border-line bg-bg-800 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2 border-b border-line px-3">
          <Search className="h-4 w-4 text-fg-muted" />
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape") {
                setCommandOpen(false);
              } else if (e.key === "ArrowDown") {
                e.preventDefault();
                setCursor((c) => Math.min(items.length - 1, c + 1));
              } else if (e.key === "ArrowUp") {
                e.preventDefault();
                setCursor((c) => Math.max(0, c - 1));
              } else if (e.key === "Enter") {
                e.preventDefault();
                const item = items[cursor];
                if (item) run(item);
              }
            }}
            placeholder="Jump to market, open news, run command…"
            className="flex-1 bg-transparent py-3 text-sm placeholder:text-fg-dim focus:outline-none"
          />
          <kbd className="rounded border border-line px-1.5 text-[10px] text-fg-dim">
            ESC
          </kbd>
        </div>
        <div className="max-h-[50vh] overflow-y-auto p-1">
          {items.length === 0 && (
            <div className="px-3 py-6 text-center text-sm text-fg-muted">
              No matches for “{q}”.
            </div>
          )}
          {items.map((i, idx) => {
            const active = idx === cursor;
            return (
              <button
                key={`${i.kind}-${i.id}`}
                onMouseEnter={() => setCursor(idx)}
                onClick={() => run(i)}
                className={cls(
                  "flex w-full items-center gap-3 rounded-md px-3 py-2 text-left",
                  active ? "bg-bg-700" : "hover:bg-bg-700/50"
                )}
              >
                <KindBadge kind={i.kind} />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm">{i.title}</div>
                  <div className="truncate text-[11px] text-fg-muted">
                    {i.subtitle}
                  </div>
                </div>
                {active && (
                  <ArrowRight className="h-4 w-4 flex-shrink-0 text-fg-muted" />
                )}
              </button>
            );
          })}
        </div>
        <div className="flex items-center justify-between border-t border-line px-3 py-1.5 text-[10px] text-fg-dim">
          <span>
            <kbd className="rounded border border-line px-1">↑↓</kbd> Navigate{" "}
            <kbd className="ml-2 rounded border border-line px-1">↵</kbd> Open
          </span>
          <span>Crude Terminal · Cmd/Ctrl+K</span>
        </div>
      </div>
    </div>
  );
}

function KindBadge({ kind }: { kind: Item["kind"] }) {
  const label =
    kind === "market" ? "MKT" : kind === "news" ? "NEWS" : "CMD";
  const color =
    kind === "market"
      ? "bg-brand/20 text-brand"
      : kind === "news"
      ? "bg-up/20 text-up"
      : "bg-bg-700 text-fg-muted";
  return (
    <span
      className={cls(
        "mono flex h-6 w-10 flex-shrink-0 items-center justify-center rounded text-[10px] font-semibold",
        color
      )}
    >
      {label}
    </span>
  );
}
