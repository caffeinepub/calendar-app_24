import type { Event } from "../backend.d";

export type RecurrenceType = "none" | "daily" | "weekly" | "monthly" | "yearly";

const RECUR_REGEX = /\[recur:(none|daily|weekly|monthly|yearly)\]$/;

/** Parse recurrence tag from description, returns type and clean description */
export function parseRecurrence(description: string): {
  recurrence: RecurrenceType;
  cleanDescription: string;
} {
  const match = description.match(RECUR_REGEX);
  if (!match) return { recurrence: "none", cleanDescription: description };
  return {
    recurrence: match[1] as RecurrenceType,
    cleanDescription: description.replace(RECUR_REGEX, "").trim(),
  };
}

/** Encode recurrence type into description string */
export function encodeRecurrence(
  description: string,
  recurrence: RecurrenceType,
): string {
  const clean = description.replace(RECUR_REGEX, "").trim();
  if (recurrence === "none") return clean;
  return clean ? `${clean} [recur:${recurrence}]` : `[recur:${recurrence}]`;
}

function addDateOffset(
  dateStr: string,
  recurrence: RecurrenceType,
  n: number,
): string {
  const d = new Date(`${dateStr}T12:00:00`);
  switch (recurrence) {
    case "daily":
      d.setDate(d.getDate() + n);
      break;
    case "weekly":
      d.setDate(d.getDate() + n * 7);
      break;
    case "monthly":
      d.setMonth(d.getMonth() + n);
      break;
    case "yearly":
      d.setFullYear(d.getFullYear() + n);
      break;
    default:
      break;
  }
  return d.toISOString().split("T")[0];
}

/**
 * Expand recurring events into individual occurrences over the next 6 months.
 * Occurrences get synthetic IDs like `${originalId}_occ_N` (as BigInt 0n for
 * safety — views only display them, editing requires the original).
 */
export function expandRecurringEvents(events: Event[]): Event[] {
  const today = new Date();
  const sixMonthsLater = new Date(
    today.getFullYear(),
    today.getMonth() + 6,
    today.getDate(),
  );
  const endStr = sixMonthsLater.toISOString().split("T")[0];

  const result: Event[] = [];

  for (const ev of events) {
    const { recurrence, cleanDescription } = parseRecurrence(ev.description);

    if (recurrence === "none") {
      // Just strip any recur tag for display
      result.push({ ...ev, description: cleanDescription });
      continue;
    }

    // Generate occurrences starting from event date
    // Include past occurrences within 1 month back and future up to 6 months
    const oneMonthBack = new Date(
      today.getFullYear(),
      today.getMonth() - 1,
      today.getDate(),
    );
    const rangeStart = oneMonthBack.toISOString().split("T")[0];

    let n = 0;
    // Start from the original event date, step forward until past endStr
    // Also go backward to find occurrences in range
    const baseDate = ev.date;

    // Find first n such that addDateOffset(baseDate, recurrence, n) >= rangeStart
    // For simplicity, iterate forward from some negative offset
    let startN = 0;
    // Walk backward to find if earlier occurrences fall in range
    for (let back = -200; back < 0; back++) {
      const d = addDateOffset(baseDate, recurrence, back);
      if (d >= rangeStart) {
        startN = back;
        break;
      }
    }

    n = startN;
    while (true) {
      const occDate = addDateOffset(baseDate, recurrence, n);
      if (occDate > endStr) break;
      if (n === 0) {
        // Original event
        result.push({ ...ev, description: cleanDescription });
      } else if (occDate >= rangeStart) {
        result.push({
          ...ev,
          id: BigInt(0), // synthetic — not editable directly
          date: occDate,
          description: cleanDescription,
        });
      }
      n++;
      // Safety cap
      if (n > 500) break;
    }
  }

  return result;
}
