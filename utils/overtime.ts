// All times in minutes since midnight for precision

export interface OvertimeResult {
  overtimeMinutes: number;
  workMinutes: number;
}

const LUNCH_START = 12 * 60;   // 720
const LUNCH_END = 13 * 60;     // 780
const CHECKOUT_MIN = 19 * 60;  // 1140 — earliest allowed checkout on weekdays
const STANDARD_CHECKIN = 9 * 60; // 540 — pivot point for standard_end calculation

function lunchDeduction(checkinMin: number, checkoutMin: number): number {
  const spanStart = Math.max(checkinMin, LUNCH_START);
  const spanEnd = Math.min(checkoutMin, LUNCH_END);
  return spanEnd > spanStart ? spanEnd - spanStart : 0;
}

// Weekday overtime formula:
//   standard_end = clamp(checkin + 11h, 19:00, 20:00)
//   overtime = max(0, checkout - standard_end)
function weekdayOvertime(checkinMin: number, checkoutMin: number): OvertimeResult {
  const ELEVEN_HOURS = 11 * 60;
  const standardEnd = Math.min(Math.max(checkinMin + ELEVEN_HOURS, CHECKOUT_MIN), 20 * 60);
  const overtimeMinutes = Math.max(0, checkoutMin - standardEnd);
  const workMinutes = checkoutMin - checkinMin - lunchDeduction(checkinMin, checkoutMin);
  return { overtimeMinutes, workMinutes };
}

// Weekend: all hours count as overtime, lunch deducted only if span covers 12-13
function weekendOvertime(checkinMin: number, checkoutMin: number): OvertimeResult {
  const deduction = lunchDeduction(checkinMin, checkoutMin);
  const workMinutes = checkoutMin - checkinMin - deduction;
  return { overtimeMinutes: workMinutes, workMinutes };
}

export function calcOvertime(
  checkinMin: number,
  checkoutMin: number,
  isWeekend: boolean
): OvertimeResult {
  if (isWeekend) return weekendOvertime(checkinMin, checkoutMin);
  return weekdayOvertime(checkinMin, checkoutMin);
}

export function timeToMinutes(hour: number, minute: number): number {
  return hour * 60 + minute;
}

// Round down to nearest 0.5h
export function roundDownHalf(minutes: number): number {
  return Math.floor(minutes / 30) / 2;
}

export function formatMinutes(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m === 0 ? `${h}:00` : `${h}:${String(m).padStart(2, '0')}`;
}
