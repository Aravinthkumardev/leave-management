import { LeaveApplication } from '../../core/models/leave.model';
import { calculateBalance, hasAvailableBalance, hasOverlap, workingDays } from './leave-policy';

const leave: LeaveApplication = { id: 1, employeeId: 2, leaveTypeId: 1, startDate: '2026-12-21', endDate: '2026-12-22', durationType: 'full', days: 2, reason: 'Family', status: 'pending', appliedDate: '2026-12-10' };
describe('Leave policy', () => {
  it('excludes weekends and public holidays', () => expect(workingDays('2026-12-24','2026-12-28','full',['2026-12-25'])).toBe(2));
  it('supports a half working day', () => expect(workingDays('2026-12-21','2026-12-21','half',[])).toBe(0.5));
  it('rejects multi-date half days and invalid dates', () => {
    expect(workingDays('2026-12-21','2026-12-22','half',[])).toBe(0);
    expect(workingDays('2026-02-30','2026-03-02','full',[])).toBe(0);
  });
  it('detects inclusive overlaps, excluding current edit and rejected requests', () => {
    expect(hasOverlap([leave],2,'2026-12-22','2026-12-24')).toBeTrue();
    expect(hasOverlap([leave],2,'2026-12-22','2026-12-24',1)).toBeFalse();
    expect(hasOverlap([{...leave,status:'rejected'}],2,'2026-12-22','2026-12-24')).toBeFalse();
  });
  it('reserves pending leave and excludes edited leave from balance', () => {
    const type = {id:1,name:'Annual leave',allocation:10};
    const records: LeaveApplication[] = [leave,{...leave,id:2,status:'approved',days:3}];
    expect(calculateBalance(records,2,type,2026).available).toBe(5);
    expect(calculateBalance(records,2,type,2026,1).available).toBe(7);
    expect(hasAvailableBalance(6,5)).toBeFalse();
    expect(hasAvailableBalance(5,5)).toBeTrue();
  });
});
