import { useMemo } from "react";
import type { Event } from "../backend.d";

const HOURS = Array.from({ length: 17 }, (_, i) => i + 6); // 6am to 10pm

function formatHour(h: number) {
  if (h === 0 || h === 24) return "12 AM";
  if (h < 12) return `${h} AM`;
  if (h === 12) return "12 PM";
  return `${h - 12} PM`;
}

function timeToMinutes(t: string) {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + (m || 0);
}

const DAY_NAMES = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];
const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

interface DayViewProps {
  selectedDate: string;
  events: Event[];
  onEventClick: (event: Event) => void;
}

export default function DayView({
  selectedDate,
  events,
  onEventClick,
}: DayViewProps) {
  const dateObj = new Date(`${selectedDate}T12:00:00`);
  const dayName = DAY_NAMES[dateObj.getDay()];
  const monthName = MONTH_NAMES[dateObj.getMonth()];
  const dayNum = dateObj.getDate();

  const SLOT_HEIGHT = 60;
  const START_HOUR = 6;

  const positionedEvents = useMemo(() => {
    return events.map((ev) => {
      const startMin = timeToMinutes(ev.startTime);
      const endMin = timeToMinutes(ev.endTime);
      const top = ((startMin - START_HOUR * 60) / 60) * SLOT_HEIGHT;
      const height = Math.max(((endMin - startMin) / 60) * SLOT_HEIGHT, 24);
      return { ...ev, top, height };
    });
  }, [events]);

  const now = new Date();
  const todayStr = now.toISOString().split("T")[0];
  const isToday = selectedDate === todayStr;
  const currentMinuteTop = isToday
    ? ((now.getHours() * 60 + now.getMinutes() - START_HOUR * 60) / 60) *
      SLOT_HEIGHT
    : null;

  return (
    <div className="flex flex-col flex-1 overflow-hidden animate-fade-in">
      {/* Day Header */}
      <div className="px-4 py-3 border-b border-border">
        <h2 className="text-sm font-semibold text-foreground">
          {dayName}, {monthName} {dayNum}
        </h2>
      </div>

      {/* Time Grid */}
      <div className="flex-1 overflow-y-auto">
        <div className="relative">
          {HOURS.map((hour) => (
            <div
              key={hour}
              className="time-grid"
              style={{ height: `${SLOT_HEIGHT}px` }}
            >
              <div className="text-[10px] text-muted-foreground text-right pr-2 pt-0 leading-none -mt-2">
                {hour === START_HOUR ? "" : formatHour(hour)}
              </div>
              <div className="border-t border-border relative" />
            </div>
          ))}

          {/* Current time indicator */}
          {currentMinuteTop !== null && currentMinuteTop >= 0 && (
            <div
              className="absolute left-12 right-0 flex items-center z-10 pointer-events-none"
              style={{ top: `${currentMinuteTop}px` }}
            >
              <div className="w-2.5 h-2.5 rounded-full bg-red-500 -ml-1.5" />
              <div className="flex-1 h-px bg-red-500" />
            </div>
          )}

          {/* Events */}
          <div className="absolute left-12 right-2 top-0">
            {positionedEvents.map((ev, idx) => (
              <button
                type="button"
                key={ev.id.toString()}
                className="event-card absolute left-0 right-0 mx-1 text-left w-full"
                style={{
                  top: `${ev.top}px`,
                  height: `${ev.height}px`,
                  backgroundColor: `${ev.color}22`,
                  borderLeft: `3px solid ${ev.color}`,
                  color: ev.color,
                }}
                onClick={() => onEventClick(ev)}
                data-ocid={`event.item.${idx + 1}`}
              >
                <div className="font-semibold text-[11px] truncate">
                  {ev.title}
                </div>
                {ev.height > 36 && (
                  <div className="text-[10px] opacity-75">
                    {ev.startTime} – {ev.endTime}
                  </div>
                )}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Empty state */}
      {events.length === 0 && (
        <div
          className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none pb-20"
          data-ocid="event.empty_state"
        >
          <div className="text-4xl mb-2">📅</div>
          <p className="text-sm text-muted-foreground">No events today</p>
          <p className="text-xs text-muted-foreground/70">Tap + to add one</p>
        </div>
      )}
    </div>
  );
}
