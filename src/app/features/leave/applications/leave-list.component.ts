import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { FormBuilder } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { TranslatePipe } from '@ngx-translate/core';
import { combineLatest, debounceTime, finalize, map } from 'rxjs';
import { Department, Employee, LeaveApplication, LeaveType } from '../../../core/models/leave.model';
import { AuthService } from '../../../core/services/auth.service';
import { EmployeeService } from '../../../core/services/employee.service';
import { LeaveService } from '../services/leave.service';
import { LeaveAction, LeaveActionsService } from '../services/leave-actions.service';
import { LeaveStatusComponent } from '../../../shared/components/leave-status.component';
import { PaginationComponent } from '../../../shared/components/pagination.component';
import { ViewMode, ViewToggleComponent } from '../../../shared/components/view-toggle.component';
import { LeaveFilterComponent, createLeaveFilters } from '../../../shared/components/leave-filter.component';
import { ConfirmationComponent } from '../../../shared/components/confirmation.component';
@Component({imports:[LeaveFilterComponent,NgTemplateOutlet,RouterLink,TranslatePipe,LeaveStatusComponent,PaginationComponent,ViewToggleComponent,ConfirmationComponent],changeDetection:ChangeDetectionStrategy.OnPush,templateUrl:'./leave-list.component.html',styleUrl:'./leave-list.component.css'})
export class LeaveListComponent{
 private readonly destroyRef=inject(DestroyRef);private readonly auth=inject(AuthService);private readonly api=inject(LeaveService);private readonly directory=inject(EmployeeService);private readonly actions=inject(LeaveActionsService);
 readonly team=inject(ActivatedRoute).snapshot.data['team']===true;
 readonly leaves=signal<LeaveApplication[]>([]);readonly employees=signal<Employee[]>([]);readonly departments=signal<Department[]>([]);readonly types=signal<LeaveType[]>([]);
 readonly loading=signal(true);readonly error=signal('');readonly actionError=signal('');readonly busy=signal(false);
 readonly mode=signal<ViewMode>('table');readonly page=signal(1);readonly pageSize=8;
 readonly selected=signal<{id:number;action:LeaveAction}|null>(null);
 readonly filters=createLeaveFilters(inject(FormBuilder));
 readonly criteria=toSignal(this.filters.valueChanges.pipe(debounceTime(250),map(()=>this.filters.getRawValue())),{initialValue:this.filters.getRawValue()});
 readonly scopedEmployees=computed(()=>this.employees().filter(e=>this.team?this.auth.canManage(e):e.id===this.auth.user().id));
 readonly filtered=computed(()=>{
  const f=this.criteria();const ids=new Set(this.scopedEmployees().map(e=>e.id));const q=f.search.trim().toLowerCase();
  return this.leaves().filter(l=>ids.has(l.employeeId)&&(!f.status||l.status===f.status)&&(!f.type||l.leaveTypeId===Number(f.type))&&(!f.employee||l.employeeId===Number(f.employee))&&(!f.department||this.employees().some(e=>e.id===l.employeeId&&e.departmentId===Number(f.department)))&&(!f.from||l.endDate>=f.from)&&(!f.to||l.startDate<=f.to)&&(!q||[(this.employeeNames()[l.employeeId] ?? String(l.employeeId)),l.reason,l.status,String(l.id)].some(v=>v.toLowerCase().includes(q)))).sort((a,b)=>b.appliedDate.localeCompare(a.appliedDate)||b.id-a.id);
 });
 readonly currentPage=computed(()=>Math.min(this.page(),Math.max(1,Math.ceil(this.filtered().length/this.pageSize))));
 readonly rows=computed(()=>this.filtered().slice((this.currentPage()-1)*this.pageSize,this.currentPage()*this.pageSize));
 constructor(){
   this.filters.valueChanges.pipe(takeUntilDestroyed()).subscribe(()=>this.page.set(1));
   combineLatest([this.api.applications$,this.directory.employees$,this.directory.departments$,this.directory.leaveTypes$]).pipe(takeUntilDestroyed()).subscribe({next:([leaves,employees,departments,types])=>{this.leaves.set(leaves);this.employees.set(employees);this.departments.set(departments);this.types.set(types);this.loading.set(false);},error:()=>{this.error.set('loadFailed');this.loading.set(false);}});
 }
  readonly employeeNames = computed<Partial<Record<number, string>>>(() => Object.fromEntries(
    this.employees().map(employee => [employee.id, employee.name])
  ));
  readonly departmentKeys = computed<Partial<Record<number, string>>>(() => Object.fromEntries(
    this.employees().map(employee => [employee.id, 'departmentNames.' + employee.departmentId])
  ));
 ask(id:number,action:LeaveAction){this.selected.set({id,action});}
 confirm(comments:string){const selected=this.selected();if(!selected||this.busy())return;this.selected.set(null);this.busy.set(true);this.actionError.set('');
 this.actions.changeStatus(selected.id,selected.action,comments).pipe(takeUntilDestroyed(this.destroyRef),finalize(()=>this.busy.set(false))).subscribe({error:()=>this.actionError.set('saveFailed')});}
 reset(){this.filters.reset();}
}
