import { Toaster } from "@/components/ui/sonner";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { CalendarCheck, CalendarDays, List, Plus, Search } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import type { Event } from "./backend.d";
import DayView from "./components/DayView";
import EventFormDialog from "./components/EventFormDialog";
import MonthView from "./components/MonthView";
import ScheduleView from "./components/ScheduleView";
import SearchBar from "./components/SearchBar";
import { useActor } from "./hooks/useActor";
import {
  useCreateEvent,
  useDeleteEvent,
  useGetEvents,
  useUpdateEvent,
} from "./hooks/useQueries";
import { expandRecurringEvents } from "./utils/recurrence";

const queryClient = new QueryClient();

type Tab = "schedule" | "month" | "day";

const SEED_EVENTS = [
  {
    title: "Morning Team Standup",
    startTime: "09:00",
    endTime: "09:30",
    description: "Daily sync with the engineering team [recur:daily]",
    color: "#1a73e8",
  },
  {
    title: "Lunch with Sarah",
    startTime: "12:30",
    endTime: "13:30",
    description: "Bistro Café on 5th Avenue",
    color: "#0f9d58",
  },
  {
    title: "Product Design Review",
    startTime: "15:00",
    endTime: "16:30",
    description: "Q2 roadmap presentation and feedback session",
    color: "#7c4dff",
  },
  {
    title: "Gym Session",
    startTime: "18:00",
    endTime: "19:00",
    description: "Upper body workout [recur:weekly]",
    color: "#f57c00",
  },
];

function CalendarApp() {
  const today = new Date().toISOString().split("T")[0];
  const [activeTab, setActiveTab] = useState<Tab>("month");
  const [selectedDate, setSelectedDate] = useState(today);
  const [viewMonth, setViewMonth] = useState(() => {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });
  const [formOpen, setFormOpen] = useState(false);
  const [editEvent, setEditEvent] = useState<Event | null>(null);
  const [seeded, setSeeded] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const { data: rawEvents = [], isLoading } = useGetEvents();
  const createEvent = useCreateEvent();
  const updateEvent = useUpdateEvent();
  const deleteEvent = useDeleteEvent();
  const { actor, isFetching } = useActor();

  // Expand recurring events for display
  const events = useMemo(() => expandRecurringEvents(rawEvents), [rawEvents]);

  // Filter by search query
  const filteredEvents = useMemo(() => {
    if (!searchQuery.trim()) return events;
    const q = searchQuery.toLowerCase();
    return events.filter(
      (e) =>
        e.title.toLowerCase().includes(q) ||
        e.description.toLowerCase().includes(q),
    );
  }, [events, searchQuery]);

  useEffect(() => {
    if (!actor || isFetching || seeded || isLoading) return;
    if (rawEvents.length > 0) {
      setSeeded(true);
      return;
    }
    setSeeded(true);
    const seedDate = today;
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowStr = tomorrow.toISOString().split("T")[0];

    const seedData = [
      { ...SEED_EVENTS[0], date: seedDate },
      { ...SEED_EVENTS[1], date: seedDate },
      { ...SEED_EVENTS[2], date: tomorrowStr },
      { ...SEED_EVENTS[3], date: seedDate },
    ];

    Promise.all(
      seedData.map((ev) =>
        actor.createEvent(
          ev.title,
          ev.date,
          ev.startTime,
          ev.endTime,
          ev.description,
          ev.color,
        ),
      ),
    ).then(() => {
      queryClient.invalidateQueries({ queryKey: ["events"] });
    });
  }, [actor, isFetching, seeded, isLoading, rawEvents.length, today]);

  const handleSelectDate = (date: string) => {
    setSelectedDate(date);
    setActiveTab("day");
    if (searchOpen) {
      setSearchOpen(false);
      setSearchQuery("");
    }
  };

  const handleToday = () => {
    setSelectedDate(today);
    setViewMonth(new Date(new Date().getFullYear(), new Date().getMonth(), 1));
  };

  const handlePrevMonth = () => {
    setViewMonth(
      (prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1),
    );
  };

  const handleNextMonth = () => {
    setViewMonth(
      (prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1),
    );
  };

  const handleSaveEvent = async (data: {
    title: string;
    date: string;
    startTime: string;
    endTime: string;
    description: string;
    color: string;
  }) => {
    try {
      if (editEvent) {
        await updateEvent.mutateAsync({ id: editEvent.id, ...data });
        toast.success("Event updated");
      } else {
        await createEvent.mutateAsync(data);
        toast.success("Event created");
      }
      setFormOpen(false);
      setEditEvent(null);
    } catch {
      toast.error("Failed to save event");
    }
  };

  const handleDeleteEvent = async () => {
    if (!editEvent) return;
    try {
      await deleteEvent.mutateAsync(editEvent.id);
      toast.success("Event deleted");
      setFormOpen(false);
      setEditEvent(null);
    } catch {
      toast.error("Failed to delete event");
    }
  };

  const handleEventClick = (ev: Event) => {
    // For recurring occurrences (id === 0n), find the original event
    if (ev.id === BigInt(0)) {
      const original = rawEvents.find(
        (r) =>
          r.title === ev.title &&
          r.startTime === ev.startTime &&
          r.endTime === ev.endTime &&
          r.color === ev.color,
      );
      if (original) {
        setEditEvent(original);
        setFormOpen(true);
        return;
      }
    }
    setEditEvent(ev);
    setFormOpen(true);
  };

  const handleSearchResultClick = (ev: Event) => {
    setSelectedDate(ev.date);
    setActiveTab("day");
    setSearchOpen(false);
    setSearchQuery("");
  };

  const selectedDateEvents = filteredEvents.filter(
    (e) => e.date === selectedDate,
  );

  const toggleSearch = () => {
    setSearchOpen((prev) => {
      if (prev) setSearchQuery("");
      return !prev;
    });
  };

  // Events for current views: when searching in schedule/month, show filtered
  const viewEvents = searchQuery.trim() ? filteredEvents : events;
  const viewDayEvents = searchQuery.trim()
    ? selectedDateEvents
    : events.filter((e) => e.date === selectedDate);

  return (
    <div className="min-h-screen bg-muted/30 flex items-start justify-center">
      <div className="phone-container">
        {/* App Bar */}
        <header className="flex items-center justify-between px-4 py-3 bg-card border-b border-border">
          <div className="flex items-center gap-2">
            <div
              className="w-8 h-8 rounded-xl flex items-center justify-center"
              style={{ background: "#1a73e8" }}
            >
              <CalendarCheck className="w-4 h-4 text-white" />
            </div>
            <span className="font-display font-bold text-base tracking-tight text-foreground">
              Calendar
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground">
              {new Date().toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
              })}
            </span>
            <button
              type="button"
              onClick={toggleSearch}
              className={[
                "w-8 h-8 rounded-full flex items-center justify-center transition-colors",
                searchOpen
                  ? "bg-primary/10 text-primary"
                  : "hover:bg-accent text-muted-foreground",
              ].join(" ")}
              aria-label={searchOpen ? "Close search" : "Open search"}
              aria-pressed={searchOpen}
              data-ocid="search.open_modal_button"
            >
              <Search className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Search Bar */}
        <SearchBar
          query={searchQuery}
          onChange={setSearchQuery}
          onClear={() => setSearchQuery("")}
          resultCount={filteredEvents.length}
          isOpen={searchOpen}
        />

        {/* Search Results (when searching) */}
        {searchOpen && searchQuery.trim() && (
          <div
            className="border-b border-border bg-card/80 max-h-48 overflow-y-auto"
            data-ocid="search.panel"
          >
            {filteredEvents.length === 0 ? (
              <div
                className="px-4 py-6 text-center"
                data-ocid="search.empty_state"
              >
                <p className="text-sm text-muted-foreground">
                  No events match your search
                </p>
              </div>
            ) : (
              <div className="px-3 py-2 flex flex-col gap-1">
                {filteredEvents.slice(0, 20).map((ev, idx) => (
                  <button
                    type="button"
                    key={`${ev.id.toString()}-${ev.date}-${idx}`}
                    onClick={() => handleSearchResultClick(ev)}
                    className="flex items-center gap-2.5 w-full text-left px-2 py-2 rounded-lg hover:bg-accent transition-colors"
                    data-ocid={idx < 3 ? `search.item.${idx + 1}` : undefined}
                  >
                    <div
                      className="w-2 h-2 rounded-full flex-shrink-0"
                      style={{ backgroundColor: ev.color }}
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground truncate">
                        {ev.title}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {ev.date} · {ev.startTime}–{ev.endTime}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Main Content */}
        <main className="flex-1 flex flex-col overflow-hidden relative">
          {isLoading ? (
            <div
              className="flex-1 flex items-center justify-center"
              data-ocid="event.loading_state"
            >
              <div className="flex flex-col items-center gap-2">
                <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                <p className="text-xs text-muted-foreground">
                  Loading events...
                </p>
              </div>
            </div>
          ) : (
            <>
              {activeTab === "month" && (
                <MonthView
                  viewMonth={viewMonth}
                  selectedDate={selectedDate}
                  events={viewEvents}
                  onPrevMonth={handlePrevMonth}
                  onNextMonth={handleNextMonth}
                  onToday={handleToday}
                  onSelectDate={handleSelectDate}
                />
              )}
              {activeTab === "day" && (
                <DayView
                  selectedDate={selectedDate}
                  events={viewDayEvents}
                  onEventClick={handleEventClick}
                />
              )}
              {activeTab === "schedule" && (
                <ScheduleView
                  events={viewEvents}
                  onEventClick={handleEventClick}
                />
              )}
            </>
          )}
        </main>

        {/* Bottom Navigation */}
        <nav className="bottom-nav">
          <button
            type="button"
            className={`nav-item ${activeTab === "schedule" ? "active" : ""}`}
            onClick={() => setActiveTab("schedule")}
            data-ocid="nav.schedule_tab"
          >
            <span className="nav-icon-wrap">
              <List className="w-5 h-5" />
            </span>
            <span>Schedule</span>
          </button>
          <button
            type="button"
            className={`nav-item ${activeTab === "month" ? "active" : ""}`}
            onClick={() => setActiveTab("month")}
            data-ocid="nav.month_tab"
          >
            <span className="nav-icon-wrap">
              <CalendarDays className="w-5 h-5" />
            </span>
            <span>Month</span>
          </button>
          <button
            type="button"
            className={`nav-item ${activeTab === "day" ? "active" : ""}`}
            onClick={() => setActiveTab("day")}
            data-ocid="nav.day_tab"
          >
            <span className="nav-icon-wrap">
              <CalendarCheck className="w-5 h-5" />
            </span>
            <span>Day</span>
          </button>
        </nav>

        {/* FAB */}
        <button
          type="button"
          className="fab"
          onClick={() => {
            setEditEvent(null);
            setFormOpen(true);
          }}
          data-ocid="event.add_button"
          aria-label="Add event"
        >
          <Plus className="w-6 h-6" />
        </button>

        {/* Event Form Dialog */}
        <EventFormDialog
          open={formOpen}
          onClose={() => {
            setFormOpen(false);
            setEditEvent(null);
          }}
          onSave={handleSaveEvent}
          onDelete={editEvent ? handleDeleteEvent : undefined}
          editEvent={editEvent}
          defaultDate={selectedDate}
          isSaving={createEvent.isPending || updateEvent.isPending}
        />

        {/* Footer */}
        <div className="text-center py-2 text-[10px] text-muted-foreground/60 border-t border-border">
          © {new Date().getFullYear()}. Built with ❤️ using{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(typeof window !== "undefined" ? window.location.hostname : "")}`}
            target="_blank"
            rel="noopener noreferrer"
            className="underline hover:text-primary transition-colors"
          >
            caffeine.ai
          </a>
        </div>
      </div>

      <Toaster position="top-center" />
    </div>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <CalendarApp />
    </QueryClientProvider>
  );
}
