import { inject, Injectable } from '@angular/core';
import { forkJoin, switchMap, take, throwError } from 'rxjs';
import { AuthService } from '../../../core/services/auth.service';
import { EmployeeService } from '../../../core/services/employee.service';
import { LeaveService } from './leave.service';
export type LeaveAction='approved'|'rejected'|'cancelled';
@Injectable({providedIn:'root'})
export class LeaveActionsService {
  private readonly auth=inject(AuthService);private readonly employees=inject(EmployeeService);private readonly leaves=inject(LeaveService);
  changeStatus(id:number,status:LeaveAction,comments:string){
    const actorId=this.auth.user().id;
    return forkJoin([this.leaves.get(id),this.employees.employees$.pipe(take(1))]).pipe(switchMap(([leave,employees])=>{
      const actor=this.auth.user();const employee=employees.find(e=>e.id===leave.employeeId);
      const permitted=status==='cancelled'?leave.employeeId===actor.id:!!employee&&this.auth.canManage(employee);
      if(actor.id!==actorId||!permitted||leave.status!=='pending'||comments.length>500)return throwError(()=>new Error('unauthorized'));
      return this.leaves.update(id,status==='cancelled'?{status}:{status,comments,approverId:actor.id,decidedDate:new Date().toISOString()});
    }));
  }
}
