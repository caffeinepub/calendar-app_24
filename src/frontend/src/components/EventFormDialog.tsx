import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import type { Event } from "../backend.d";
import {
  type RecurrenceType,
  encodeRecurrence,
  parseRecurrence,
} from "../utils/recurrence";

const EVENT_COLORS = [
  { label: "Blue", value: "#1a73e8" },
  { label: "Red", value: "#d93025" },
  { label: "Green", value: "#0f9d58" },
  { label: "Orange", value: "#f57c00" },
  { label: "Purple", value: "#7c4dff" },
  { label: "Teal", value: "#00897b" },
];

const RECURRENCE_OPTIONS: { label: string; value: RecurrenceType }[] = [
  { label: "Does not repeat", value: "none" },
  { label: "Daily", value: "daily" },
  { label: "Weekly", value: "weekly" },
  { label: "Monthly", value: "monthly" },
  { label: "Yearly", value: "yearly" },
];

interface EventFormDialogProps {
  open: boolean;
  onClose: () => void;
  onSave: (event: {
    title: string;
    date: string;
    startTime: string;
    endTime: string;
    description: string;
    color: string;
  }) => void;
  onDelete?: () => void;
  editEvent?: Event | null;
  defaultDate?: string;
  isSaving?: boolean;
}

export default function EventFormDialog({
  open,
  onClose,
  onSave,
  onDelete,
  editEvent,
  defaultDate,
  isSaving,
}: EventFormDialogProps) {
  const [title, setTitle] = useState("");
  const [date, setDate] = useState("");
  const [startTime, setStartTime] = useState("09:00");
  const [endTime, setEndTime] = useState("10:00");
  const [description, setDescription] = useState("");
  const [color, setColor] = useState("#1a73e8");
  const [recurrence, setRecurrence] = useState<RecurrenceType>("none");
  const [titleError, setTitleError] = useState("");

  useEffect(() => {
    if (open) {
      if (editEvent) {
        const { recurrence: rec, cleanDescription } = parseRecurrence(
          editEvent.description,
        );
        setTitle(editEvent.title);
        setDate(editEvent.date);
        setStartTime(editEvent.startTime);
        setEndTime(editEvent.endTime);
        setDescription(cleanDescription);
        setColor(editEvent.color);
        setRecurrence(rec);
      } else {
        setTitle("");
        setDate(defaultDate || new Date().toISOString().split("T")[0]);
        setStartTime("09:00");
        setEndTime("10:00");
        setDescription("");
        setColor("#1a73e8");
        setRecurrence("none");
      }
      setTitleError("");
    }
  }, [open, editEvent, defaultDate]);

  const handleSave = () => {
    if (!title.trim()) {
      setTitleError("Title is required");
      return;
    }
    onSave({
      title: title.trim(),
      date,
      startTime,
      endTime,
      description: encodeRecurrence(description, recurrence),
      color,
    });
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent
        className="w-full max-w-[400px] rounded-2xl p-0 gap-0 overflow-hidden"
        data-ocid="event.dialog"
      >
        <DialogHeader className="px-5 pt-5 pb-0">
          <DialogTitle className="text-base font-semibold">
            {editEvent ? "Edit event" : "New event"}
          </DialogTitle>
        </DialogHeader>

        <div className="px-5 py-4 flex flex-col gap-4">
          {/* Title */}
          <div className="flex flex-col gap-1">
            <Label
              htmlFor="event-title"
              className="text-xs text-muted-foreground"
            >
              Title *
            </Label>
            <Input
              id="event-title"
              placeholder="Add title"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (e.target.value.trim()) setTitleError("");
              }}
              className="h-10 text-sm"
              data-ocid="event.input"
            />
            {titleError && (
              <p
                className="text-xs text-destructive"
                data-ocid="event.error_state"
              >
                {titleError}
              </p>
            )}
          </div>

          {/* Date */}
          <div className="flex flex-col gap-1">
            <Label
              htmlFor="event-date"
              className="text-xs text-muted-foreground"
            >
              Date
            </Label>
            <Input
              id="event-date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="h-10 text-sm"
              data-ocid="event.date_input"
            />
          </div>

          {/* Times */}
          <div className="flex gap-3">
            <div className="flex-1 flex flex-col gap-1">
              <Label
                htmlFor="start-time"
                className="text-xs text-muted-foreground"
              >
                Start
              </Label>
              <Input
                id="start-time"
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="h-10 text-sm"
                data-ocid="event.start_time_input"
              />
            </div>
            <div className="flex-1 flex flex-col gap-1">
              <Label
                htmlFor="end-time"
                className="text-xs text-muted-foreground"
              >
                End
              </Label>
              <Input
                id="end-time"
                type="time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="h-10 text-sm"
                data-ocid="event.end_time_input"
              />
            </div>
          </div>

          {/* Recurrence */}
          <div className="flex flex-col gap-1">
            <Label className="text-xs text-muted-foreground">Repeat</Label>
            <Select
              value={recurrence}
              onValueChange={(v) => setRecurrence(v as RecurrenceType)}
            >
              <SelectTrigger
                className="h-10 text-sm"
                data-ocid="event.recurrence_select"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {RECURRENCE_OPTIONS.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Description */}
          <div className="flex flex-col gap-1">
            <Label
              htmlFor="event-desc"
              className="text-xs text-muted-foreground"
            >
              Description
            </Label>
            <Textarea
              id="event-desc"
              placeholder="Add description (optional)"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="text-sm resize-none min-h-[72px]"
              data-ocid="event.textarea"
            />
          </div>

          {/* Color Picker */}
          <div className="flex flex-col gap-2">
            <Label className="text-xs text-muted-foreground">Color</Label>
            <div className="flex gap-2 flex-wrap">
              {EVENT_COLORS.map((c) => (
                <button
                  key={c.value}
                  type="button"
                  onClick={() => setColor(c.value)}
                  className="w-8 h-8 rounded-full flex items-center justify-center transition-transform hover:scale-110"
                  style={{ backgroundColor: c.value }}
                  aria-label={c.label}
                >
                  {color === c.value && (
                    <span className="text-white text-xs font-bold">✓</span>
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="px-5 pb-5 flex gap-2 justify-between">
          {editEvent && onDelete ? (
            <Button
              variant="ghost"
              size="sm"
              className="text-destructive hover:text-destructive hover:bg-destructive/10"
              onClick={onDelete}
              data-ocid="event.delete_button"
            >
              Delete
            </Button>
          ) : (
            <div />
          )}
          <div className="flex gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={onClose}
              data-ocid="event.cancel_button"
            >
              Cancel
            </Button>
            <Button
              size="sm"
              onClick={handleSave}
              disabled={isSaving}
              className="bg-primary text-primary-foreground hover:bg-primary/90"
              data-ocid="event.save_button"
            >
              {isSaving ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin mr-1" />
              ) : null}
              {isSaving ? "Saving..." : "Save"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
