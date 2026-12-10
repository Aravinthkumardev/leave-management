import { Injectable } from '@angular/core';
import { Employee, LeaveApplication } from '../../../core/models/leave.model';
export interface ReportFilters { department:string;employee:string;type:string;status:string;from:string;to:string;scope:string; }
@Injectable({providedIn:'root'})
export class ReportService {
 filter(leaves:LeaveApplication[],employees:Employee[],f:ReportFilters):LeaveApplication[]{
  const ids=new Set(employees.filter(e=>(!f.department||e.departmentId===Number(f.department))&&(!f.employee||e.id===Number(f.employee))).map(e=>e.id));
  return leaves.filter(l=>ids.has(l.employeeId)&&(!f.type||l.leaveTypeId===Number(f.type))&&(!f.status||l.status===f.status)&&(!f.from||l.endDate>=f.from)&&(!f.to||l.startDate<=f.to)).sort((a,b)=>b.appliedDate.localeCompare(a.appliedDate)||b.id-a.id);
 }
}
