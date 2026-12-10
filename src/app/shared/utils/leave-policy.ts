import { DurationType, LeaveApplication, LeaveBalance, LeaveType } from '../../core/models/leave.model';

const DAY_MS = 86_400_000;
export function localToday(): string {
  const d = new Date();
  return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
}
function dateNumber(value: string): number {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return NaN;
  const number = Date.parse(value + 'T00:00:00Z');
  return Number.isFinite(number) && new Date(number).toISOString().slice(0, 10) === value ? number : NaN;
}
// UTC day arithmetic avoids DST shifts. Dates are inclusive.
export function workingDays(start: string, end: string, duration: DurationType, holidays: readonly string[]): number {
  const from = dateNumber(start), to = dateNumber(end);
  if (!Number.isFinite(from) || !Number.isFinite(to) || to < from || to - from > 366 * DAY_MS) return 0;
  if (duration === 'half' && from !== to) return 0;
  const excluded = new Set(holidays);
  let total = 0;
  for (let day = from; day <= to; day += DAY_MS) {
    const date = new Date(day);
    if (date.getUTCDay() !== 0 && date.getUTCDay() !== 6 && !excluded.has(date.toISOString().slice(0, 10))) total++;
  }
  return duration === 'half' ? total / 2 : total;
}
export function hasOverlap(leaves: readonly LeaveApplication[], employeeId: number, start: string, end: string, excludeId?: number): boolean {
  return leaves.some(l => l.id !== excludeId && l.employeeId === employeeId &&
    (l.status === 'pending' || l.status === 'approved') && l.startDate <= end && l.endDate >= start);
}
export function calculateBalance(leaves: readonly LeaveApplication[], employeeId: number, type: LeaveType, year: number, excludeId?: number): LeaveBalance {
  const matching = leaves.filter(l => l.id !== excludeId && l.employeeId === employeeId && l.leaveTypeId === type.id && l.startDate.startsWith(year + '-'));
  const used = matching.filter(l => l.status === 'approved').reduce((sum, l) => sum + l.days, 0);
  const pending = matching.filter(l => l.status === 'pending').reduce((sum, l) => sum + l.days, 0);
  return { employeeId, leaveTypeId: type.id, year, allocated: type.allocation, used, pending, available: type.allocation - used - pending };
}
export function hasAvailableBalance(days: number, available: number): boolean { return days > 0 && days <= available; }
