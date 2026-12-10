export type Role = 'employee' | 'manager' | 'admin';
export type LeaveStatus = 'pending' | 'approved' | 'rejected' | 'cancelled';
export type DurationType = 'full' | 'half';
export interface Department { id: number; name: string; }
export interface Employee { id: number; name: string; departmentId: number; role: Role; managerId?: number; }
export interface LeaveType { id: number; name: string; allocation: number; }
export interface LeaveDraft { employeeId: number; leaveTypeId: number; startDate: string; endDate: string; durationType: DurationType; days: number; reason: string; }
export interface LeaveApplication extends LeaveDraft { id: number; status: LeaveStatus; appliedDate: string; decidedDate?: string; approverId?: number; comments?: string; }
export interface LeaveBalance { employeeId: number; leaveTypeId: number; year: number; allocated: number; used: number; pending: number; available: number; }
export interface PublicHoliday { date: string; localName: string; name: string; countryCode: string; global: boolean; }
