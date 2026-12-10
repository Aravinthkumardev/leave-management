import { Injectable, inject } from '@angular/core';
import { Observable, forkJoin, switchMap, take, throwError } from 'rxjs';
import { LeaveApplication, LeaveDraft } from '../../../core/models/leave.model';
import { AuthService } from '../../../core/services/auth.service';
import { EmployeeService } from '../../../core/services/employee.service';
import { calculateBalance, hasAvailableBalance, hasOverlap, localToday, workingDays } from '../../../shared/utils/leave-policy';
import { LeaveService } from './leave.service';
import { PublicHolidayService } from './public-holiday.service';
@Injectable({providedIn:'root'})
export class LeaveRequestService {
 private readonly auth=inject(AuthService);private readonly directory=inject(EmployeeService);private readonly leaves=inject(LeaveService);private readonly holidays=inject(PublicHolidayService);
 save(draft:LeaveDraft,id?:number):Observable<LeaveApplication>{
  const actor=this.auth.user().id;
  const fail=(key:string)=>throwError(()=>new Error(key));
  if(!['full','half'].includes(draft.durationType)||!draft.reason.trim()||draft.reason.length>500||!draft.startDate||!draft.endDate)return fail('requiredFields');
  if(draft.endDate<draft.startDate)return fail('dateOrder');
  if(draft.startDate<localToday())return fail('pastDate');
  if(draft.startDate.slice(0,4)!==draft.endDate.slice(0,4))return fail('crossYear');
  if(draft.durationType==='half'&&draft.startDate!==draft.endDate)return fail('halfDayRange');
  const year=Number(draft.startDate.slice(0,4));
  return forkJoin([this.directory.employees$.pipe(take(1)),this.directory.leaveTypes$.pipe(take(1)),this.leaves.list(),this.holidays.getResult(year)]).pipe(switchMap(([employees,types,leaves,holidays])=>{
    const employee=employees.find(e=>e.id===draft.employeeId),type=types.find(t=>t.id===draft.leaveTypeId),existing=leaves.find(l=>l.id===id);
    if(this.auth.user().id!==actor||!employee||(employee.id!==actor&&!this.auth.canManage(employee))||(id!==undefined&&(!existing||existing.status!=='pending'||existing.employeeId!==employee.id)))return fail('unauthorized');
    if(!type)return fail('requiredFields');
    const days=workingDays(draft.startDate,draft.endDate,draft.durationType,holidays.data.map(h=>h.date));
    if(!days)return fail('noWorkingDays');
    if(hasOverlap(leaves,employee.id,draft.startDate,draft.endDate,id))return fail('overlap');
    if(!hasAvailableBalance(days,calculateBalance(leaves,employee.id,type,year,id).available))return fail('insufficientBalance');
    const payload={...draft,days,reason:draft.reason.trim()};
    return id===undefined?this.leaves.create(payload):this.leaves.update(id,payload);
  }));
 }
}
