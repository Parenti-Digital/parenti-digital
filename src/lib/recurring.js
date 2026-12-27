import { base44 } from "@/api/base44Client";
import { addDays, today } from "@/lib/billing";

export const frequencies = { monthly: "Every month", quarterly: "Every 3 months", yearly: "Every year" };
const months = { monthly: 1, quarterly: 3, yearly: 12 };

// Counted from the anchor date, so a schedule on the 31st returns to the 31st after a short month.
function addMonths(date, count) {
  const [year, month, day] = date.split("-").map(Number);
  const lastDay = new Date(Date.UTC(year, month + count, 0)).getUTCDate();
  return new Date(Date.UTC(year, month - 1 + count, Math.min(day, lastDay))).toISOString().slice(0, 10);
}

export function nextOccurrence({ anchor_date, frequency }, after) {
  let count = 0;
  while (addMonths(anchor_date, count) <= after) count += months[frequency];
  return addMonths(anchor_date, count);
}

// Resuming skips the dates missed while paused, so the client isn't billed for them.
export const setPaused = (schedule, paused) =>
  base44.entities.RecurringInvoice.update(
    schedule.id,
    paused
      ? { status: "paused" }
      : {
          status: "active",
          next_date:
            schedule.next_date < today()
              ? nextOccurrence(schedule, addDays(today(), -1))
              : schedule.next_date,
        },
  );