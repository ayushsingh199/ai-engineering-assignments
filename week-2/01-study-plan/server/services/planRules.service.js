import { HttpError } from "@course/shared/errors";

const DAY_MS = 24 * 60 * 60 * 1000;
export const MAX_PLAN_DAYS = 30;
export const MAX_PLAN_LENGTH = 50000;

const utcMidnight = (date) => Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());

/** Calendar days from today to the deadline in UTC, counting both. */
export const inclusiveUtcDays = (deadline, now = new Date()) =>
  (utcMidnight(deadline) - utcMidnight(now)) / DAY_MS + 1;

/** The study time a goal allows, or a 400 when the deadline cannot be planned for. */
export function planBudget(goal, now = new Date()) {
  const days = inclusiveUtcDays(goal.deadline, now);
  if (days < 1) throw new HttpError(400, "Study goal deadline has already passed");
  if (days > MAX_PLAN_DAYS) throw new HttpError(400, `AI plans support up to ${MAX_PLAN_DAYS} days`);
  return { days, availableHours: days * goal.hoursPerDay };
}
