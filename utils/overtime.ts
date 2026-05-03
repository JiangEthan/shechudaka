// All times in minutes since midnight for precision.

import { ClockRecord, getAllRecords, upsertRecord } from '@/storage/records';
import { DEFAULT_CONFIG, OvertimeConfig } from '@/storage/settings';

export interface OvertimeResult {
  overtimeMinutes: number;
  workMinutes: number;
}

function lunchDeduction(
  checkinMin: number,
  checkoutMin: number,
  lunchStartMin: number,
  lunchEndMin: number,
): number {
  const spanStart = Math.max(checkinMin, lunchStartMin);
  const spanEnd = Math.min(checkoutMin, lunchEndMin);
  return spanEnd > spanStart ? spanEnd - spanStart : 0;
}

function weekdayOvertime(checkinMin: number, checkoutMin: number, config: OvertimeConfig): OvertimeResult {
  const totalSpan = config.standardWorkHours + (config.lunchEndMin - config.lunchStartMin);
  const standardEnd = Math.min(
    Math.max(checkinMin + totalSpan, config.checkoutMin),
    config.standardEndCap,
  );
  const overtimeMinutes = Math.max(0, checkoutMin - standardEnd);
  const workMinutes = checkoutMin - checkinMin - lunchDeduction(
    checkinMin,
    checkoutMin,
    config.lunchStartMin,
    config.lunchEndMin,
  );
  return { overtimeMinutes, workMinutes };
}

function weekendOvertime(checkinMin: number, checkoutMin: number, config: OvertimeConfig): OvertimeResult {
  const deduction = lunchDeduction(checkinMin, checkoutMin, config.lunchStartMin, config.lunchEndMin);
  const workMinutes = checkoutMin - checkinMin - deduction;
  return { overtimeMinutes: workMinutes, workMinutes };
}

export function calcOvertime(
  checkinMin: number,
  checkoutMin: number,
  isWeekend: boolean,
  config: OvertimeConfig = DEFAULT_CONFIG,
): OvertimeResult {
  if (isWeekend) return weekendOvertime(checkinMin, checkoutMin, config);
  return weekdayOvertime(checkinMin, checkoutMin, config);
}

export async function recalcAllRecords(config: OvertimeConfig): Promise<void> {
  const records: ClockRecord[] = await getAllRecords();
  for (const record of records) {
    if (record.checkout === null) continue;
    const result = calcOvertime(record.checkin, record.checkout, record.is_weekend === 1, config);
    await upsertRecord({
      date: record.date,
      checkin: record.checkin,
      checkout: record.checkout,
      is_weekend: record.is_weekend,
      overtime_minutes: result.overtimeMinutes,
    });
  }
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
