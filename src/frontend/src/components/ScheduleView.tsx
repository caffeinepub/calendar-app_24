import { useMemo } from "react";
import type { Event } from "../backend.d";

const MONTH_NAMES = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];
const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

interface ScheduleViewProps {
  events: Event[];
  onEventClick: (event: Event) => void;
}

export default function ScheduleView({
  events,
  onEventClick,
}: ScheduleViewProps) {
  const grouped = useMemo(() => {
    const sorted = [...events].sort((a, b) => {
      if (a.date !== b.date) return a.date.localeCompare(b.date);
      return a.startTime.localeCompare(b.startTime);
    });
    const map: Record<string, Event[]> = {};
    for (const ev of sorted) {
      if (!map[ev.date]) map[ev.date] = [];
      map[ev.date].push(ev);
    }
    return Object.entries(map).sort(([a], [b]) => a.localeCompare(b));
  }, [events]);

  if (events.length === 0) {
    return (
      <div
        className="flex-1 flex flex-col items-center justify-center pb-24 animate-fade-in"
        data-ocid="event.empty_state"
      >
        <div className="text-5xl mb-3">🗓️</div>
        <p className="text-sm font-medium text-foreground">
          No upcoming events
        </p>
        <p className="text-xs text-muted-foreground mt-1">
          Tap + to schedule something
        </p>
      </div>
    );
  }

  let itemIndex = 0;

  return (
    <div className="flex-1 overflow-y-auto animate-fade-in pb-24">
      {grouped.map(([date, dateEvents]) => {
        const d = new Date(`${date}T12:00:00`);
        const dayNum = d.getDate();
        const dayName = DAY_NAMES[d.getDay()];
        const monthName = MONTH_NAMES[d.getMonth()];
        const today = new Date().toISOString().split("T")[0];
        const isToday = date === today;

        return (
          <div key={date}>
            <div className="flex items-center gap-3 px-4 pt-4 pb-2">
              <div
                className={[
                  "flex flex-col items-center w-10",
                  isToday ? "text-primary" : "text-muted-foreground",
                ].join(" ")}
              >
                <span className="text-[11px] font-medium uppercase">
                  {dayName}
                </span>
                <span
                  className={[
                    "text-lg font-bold leading-tight",
                    isToday
                      ? "w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-base"
                      : "",
                  ].join(" ")}
                >
                  {dayNum}
                </span>
                <span className="text-[10px]">{monthName}</span>
              </div>
              <div className="flex-1 h-px bg-border" />
            </div>

            <div className="flex flex-col gap-1.5 px-4 pb-1">
              {dateEvents.map((ev) => {
                itemIndex += 1;
                const ocid =
                  itemIndex <= 3 ? `event.item.${itemIndex}` : undefined;
                return (
                  <button
                    type="button"
                    key={ev.id.toString()}
                    className="flex items-stretch gap-3 w-full text-left rounded-xl bg-card border border-border hover:bg-accent/50 transition-colors p-3 group"
                    onClick={() => onEventClick(ev)}
                    data-ocid={ocid}
                  >
                    <div
                      className="w-1 rounded-full flex-shrink-0"
                      style={{ backgroundColor: ev.color }}
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground truncate">
                        {ev.title}
                      </p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {ev.startTime} – {ev.endTime}
                      </p>
                      {ev.description && (
                        <p className="text-xs text-muted-foreground/80 mt-0.5 truncate">
                          {ev.description}
                        </p>
                      )}
                    </div>
                    <div
                      className="w-2.5 h-2.5 rounded-full mt-1 flex-shrink-0"
                      style={{ backgroundColor: ev.color }}
                    />
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}
