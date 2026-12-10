import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { AuthService } from '../../../core/services/auth.service';
import { EmployeeService } from '../../../core/services/employee.service';
import { Employee, LeaveApplication, LeaveDraft } from '../../../core/models/leave.model';
import { LeaveService } from './leave.service';
import { LeaveRequestService } from './leave-request.service';
import { PublicHolidayService } from './public-holiday.service';

describe('LeaveRequestService',()=>{
 const employee:Employee={id:1,name:'Asha',role:'employee',departmentId:1,managerId:2};
 const other:Employee={id:3,name:'Meera',role:'employee',departmentId:1,managerId:2};
 // A future Monday, independent of the current year of this demo.
 const year=new Date().getFullYear()+1;
 const monday=new Date(Date.UTC(year,0,4));
 monday.setUTCDate(monday.getUTCDate()+(8-monday.getUTCDay())%7);
 const date=monday.toISOString().slice(0,10);
 const draft:LeaveDraft={employeeId:1,leaveTypeId:1,startDate:date,endDate:date,durationType:'full',days:999,reason:'Family event'};
 const existing:LeaveApplication={...draft,id:9,days:1,status:'pending',appliedDate:date};
 let rows:LeaveApplication[];
 let api:jasmine.SpyObj<LeaveService>;
 let service:LeaveRequestService;
 beforeEach(()=>{
  sessionStorage.removeItem('demo-user');rows=[];
  api=jasmine.createSpyObj<LeaveService>('LeaveService',['list','create','update']);
  api.list.and.callFake(()=>of(rows));
  api.create.and.callFake(d=>of({...d,id:10,status:'pending',appliedDate:date}));
  api.update.and.callFake((id,changes)=>of({...existing,...changes,id}));
  TestBed.configureTestingModule({providers:[
    {provide:EmployeeService,useValue:{employees$:of([employee,other]),leaveTypes$:of([{id:1,name:'Annual',allocation:2}])}},
    {provide:LeaveService,useValue:api},
    {provide:PublicHolidayService,useValue:{getResult:()=>of({data:[],source:'api'})}}
  ]});
  service=TestBed.inject(LeaveRequestService);
 });
 afterEach(()=>sessionStorage.removeItem('demo-user'));
 it('recalculates duration instead of trusting the draft',()=>{
  service.save(draft).subscribe(r=>expect(r.days).toBe(1));
  expect(api.create).toHaveBeenCalledWith({...draft,days:1});
 });
 it('rejects overlap before writing',()=>{
  rows=[existing];
  service.save(draft).subscribe({next:()=>fail('Expected overlap error'),error:e=>expect(e.message).toBe('overlap')});
  expect(api.create).not.toHaveBeenCalled();
 });
 it('allows an edit to exclude its own record',()=>{
  rows=[existing];
  service.save(draft,9).subscribe(r=>expect(r.id).toBe(9));
  expect(api.update).toHaveBeenCalled();
 });
 it('blocks unauthorized employee changes',()=>{
  service.save({...draft,employeeId:3}).subscribe({next:()=>fail('Expected authorization error'),error:e=>expect(e.message).toBe('unauthorized')});
  expect(api.create).not.toHaveBeenCalled();
 });
 it('allows a manager to create for a direct report',()=>{
  TestBed.inject(AuthService).select(2);
  service.save({...draft,employeeId:3}).subscribe(r=>expect(r.employeeId).toBe(3));
  expect(api.create).toHaveBeenCalled();
 });
});
