import { CalendarClock } from "lucide-react";
import { calendarEvents, type CalendarEvent } from "../lib/mock";
import { cls } from "../lib/utils";

export default function EconomicCalendar() {
  // Group by date
  const byDate = calendarEvents.reduce<Record<string, CalendarEvent[]>>(
    (acc, e) => {
      (acc[e.date] ||= []).push(e);
      return acc;
    },
    {}
  );
  const dates = Object.keys(byDate).sort();

  return (
    <section className="card flex h-full flex-col">
      <div className="card-header">
        <div className="flex items-center gap-2">
          <CalendarClock className="h-4 w-4 text-fg-muted" />
          <h3 className="card-title">Economic Calendar</h3>
        </div>
        <span className="pill-neutral">Next 72h</span>
      </div>

      <div className="divide-y divide-line overflow-y-auto">
        {dates.map((date) => (
          <div key={date} className="py-2">
            <div className="px-4 pb-1 text-[11px] uppercase tracking-wider text-fg-dim">
              {formatDate(date)}
            </div>
            {byDate[date].map((e, i) => (
              <div
                key={`${date}-${i}`}
                className="grid grid-cols-[56px_auto_1fr_auto] items-center gap-3 px-4 py-2 hover:bg-bg-700/40"
              >
                <span className="mono text-xs text-fg-muted">{e.time}</span>
                <CountryTag code={e.country} />
                <span className="truncate text-[13px] text-fg">
                  {e.title}
                </span>
                <div className="flex items-center gap-2">
                  <ImpactDots impact={e.impact} />
                  <div className="hidden text-right text-[11px] text-fg-muted md:block">
                    {e.forecast && (
                      <div>
                        F: <span className="mono text-fg">{e.forecast}</span>
                      </div>
                    )}
                    {e.previous && (
                      <div>
                        P: <span className="mono">{e.previous}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}

function formatDate(d: string) {
  const date = new Date(d);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const diffDays = Math.round(
    (date.getTime() - today.getTime()) / 86400_000
  );
  const label =
    diffDays === 0
      ? "Today"
      : diffDays === 1
      ? "Tomorrow"
      : date.toLocaleDateString("en-US", { weekday: "long" });
  return `${label} · ${date.toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
  })}`;
}

function CountryTag({ code }: { code: CalendarEvent["country"] }) {
  const flag: Record<CalendarEvent["country"], string> = {
    US: "🇺🇸",
    EU: "🇪🇺",
    CN: "🇨🇳",
    SA: "🇸🇦",
    RU: "🇷🇺",
    GLOBAL: "🌐",
  };
  return (
    <span className="inline-flex items-center gap-1 rounded-md border border-line bg-bg-700 px-1.5 py-0.5 text-[11px] text-fg-muted">
      <span aria-hidden>{flag[code]}</span>
      {code}
    </span>
  );
}

function ImpactDots({ impact }: { impact: CalendarEvent["impact"] }) {
  const count = impact === "high" ? 3 : impact === "medium" ? 2 : 1;
  const color =
    impact === "high" ? "bg-down" : impact === "medium" ? "bg-brand" : "bg-up";
  return (
    <div className="flex items-center gap-0.5" title={`${impact} impact`}>
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className={cls(
            "h-1.5 w-1.5 rounded-full",
            i < count ? color : "bg-bg-700"
          )}
        />
      ))}
    </div>
  );
}
