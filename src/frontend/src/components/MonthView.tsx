import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useMemo } from "react";
import type { Event } from "../backend.d";

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = [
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

function toDateString(year: number, month: number, day: number) {
  return `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

interface MonthViewProps {
  viewMonth: Date;
  selectedDate: string;
  events: Event[];
  onPrevMonth: () => void;
  onNextMonth: () => void;
  onToday: () => void;
  onSelectDate: (date: string) => void;
}

export default function MonthView({
  viewMonth,
  selectedDate,
  events,
  onPrevMonth,
  onNextMonth,
  onToday,
  onSelectDate,
}: MonthViewProps) {
  const today = new Date().toISOString().split("T")[0];
  const year = viewMonth.getFullYear();
  const month = viewMonth.getMonth();

  const eventsByDate = useMemo(() => {
    const map: Record<string, string[]> = {};
    for (const ev of events) {
      if (!map[ev.date]) map[ev.date] = [];
      if (!map[ev.date].includes(ev.color)) map[ev.date].push(ev.color);
    }
    return map;
  }, [events]);

  const firstDayOfMonth = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const daysInPrevMonth = new Date(year, month, 0).getDate();

  const cells: Array<{ day: number; currentMonth: boolean; dateStr: string }> =
    [];

  for (let i = firstDayOfMonth - 1; i >= 0; i--) {
    const d = daysInPrevMonth - i;
    const prevMonth = month === 0 ? 11 : month - 1;
    const prevYear = month === 0 ? year - 1 : year;
    cells.push({
      day: d,
      currentMonth: false,
      dateStr: toDateString(prevYear, prevMonth, d),
    });
  }

  for (let d = 1; d <= daysInMonth; d++) {
    cells.push({
      day: d,
      currentMonth: true,
      dateStr: toDateString(year, month, d),
    });
  }

  const remaining = 42 - cells.length;
  for (let d = 1; d <= remaining; d++) {
    const nextMonth = month === 11 ? 0 : month + 1;
    const nextYear = month === 11 ? year + 1 : year;
    cells.push({
      day: d,
      currentMonth: false,
      dateStr: toDateString(nextYear, nextMonth, d),
    });
  }

  const weeks: (typeof cells)[] = [];
  for (let i = 0; i < cells.length; i += 7) {
    weeks.push(cells.slice(i, i + 7));
  }

  return (
    <div className="flex flex-col flex-1 animate-fade-in">
      {/* Month Header */}
      <div className="flex items-center justify-between px-4 py-3">
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={onPrevMonth}
            className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-accent transition-colors"
            data-ocid="calendar.prev_button"
            aria-label="Previous month"
          >
            <ChevronLeft className="w-4 h-4 text-muted-foreground" />
          </button>
          <h2 className="text-base font-semibold w-36 text-center">
            {MONTHS[month]} {year}
          </h2>
          <button
            type="button"
            onClick={onNextMonth}
            className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-accent transition-colors"
            data-ocid="calendar.next_button"
            aria-label="Next month"
          >
            <ChevronRight className="w-4 h-4 text-muted-foreground" />
          </button>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={onToday}
          className="h-7 text-xs rounded-full px-3 border-primary/30 text-primary hover:bg-primary/5"
          data-ocid="calendar.today_button"
        >
          Today
        </Button>
      </div>

      {/* Day Headers */}
      <div className="grid grid-cols-7 px-2">
        {DAYS.map((d) => (
          <div
            key={d}
            className="text-center text-[11px] font-medium text-muted-foreground py-1"
          >
            {d}
          </div>
        ))}
      </div>

      {/* Calendar Grid */}
      <div className="flex-1 px-2">
        {weeks.map((week, wi) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: week index is stable
          <div key={wi} className="grid grid-cols-7">
            {week.map((cell, di) => {
              const isToday = cell.dateStr === today;
              const isSelected = cell.dateStr === selectedDate;
              const dots = eventsByDate[cell.dateStr] || [];
              const ocid = wi === 0 ? `calendar.day_cell.${di + 1}` : undefined;

              return (
                <button
                  type="button"
                  key={cell.dateStr}
                  className="flex flex-col items-center py-1 cursor-pointer group bg-transparent border-none"
                  onClick={() => onSelectDate(cell.dateStr)}
                  data-ocid={ocid}
                  aria-label={cell.dateStr}
                  aria-pressed={isSelected}
                >
                  <div
                    className={[
                      "w-8 h-8 rounded-full flex items-center justify-center text-[13px] font-medium transition-colors",
                      isToday && !isSelected
                        ? "bg-primary text-primary-foreground"
                        : "",
                      isSelected && !isToday
                        ? "bg-primary/15 text-primary"
                        : "",
                      isSelected && isToday
                        ? "bg-primary text-primary-foreground"
                        : "",
                      !isToday && !isSelected && cell.currentMonth
                        ? "text-foreground group-hover:bg-accent"
                        : "",
                      !cell.currentMonth ? "text-muted-foreground/50" : "",
                    ]
                      .filter(Boolean)
                      .join(" ")}
                  >
                    {cell.day}
                  </div>
                  <div className="flex gap-0.5 h-2 items-center justify-center">
                    {dots.slice(0, 3).map((dotColor) => (
                      <div
                        key={dotColor}
                        className="w-1.5 h-1.5 rounded-full"
                        style={{ backgroundColor: dotColor }}
                      />
                    ))}
                  </div>
                </button>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
