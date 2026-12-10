import { Injectable, inject } from '@angular/core';
import { combineLatest, map } from 'rxjs';
import { EmployeeService } from '../../../core/services/employee.service';
import { LeaveService } from './leave.service';
import { Employee, LeaveApplication, LeaveType } from '../../../core/models/leave.model';
import { calculateBalance, localToday } from '../../../shared/utils/leave-policy';
@Injectable({providedIn:'root'})
export class DashboardService {
 private readonly directory=inject(EmployeeService);private readonly leaves=inject(LeaveService);
 readonly data$=combineLatest([this.directory.employees$,this.directory.departments$,this.directory.leaveTypes$,this.leaves.applications$]).pipe(map(([employees,departments,types,leaves])=>({employees,departments,types,leaves})));
 summarize(visible:LeaveApplication[],employees:Employee[],types:LeaveType[],allLeaves:LeaveApplication[],year:number){
  const today=localToday();
  return [
   {label:'totalApplications',value:visible.length,kind:'primary'},
   {label:'pending',value:visible.filter(l=>l.status==='pending').length,kind:'warning'},
   {label:'approved',value:visible.filter(l=>l.status==='approved').length,kind:'success'},
   {label:'rejected',value:visible.filter(l=>l.status==='rejected').length,kind:'danger'},
   {label:'onLeave',value:new Set(visible.filter(l=>l.status==='approved'&&l.startDate<=today&&l.endDate>=today).map(l=>l.employeeId)).size,kind:'primary'},
   {label:'totalAvailable',value:employees.reduce((sum,e)=>sum+types.reduce((n,t)=>n+calculateBalance(allLeaves,e.id,t,year).available,0),0),kind:'success'}
  ];
 }
}
