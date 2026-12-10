import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { takeUntilDestroyed, toObservable, toSignal } from '@angular/core/rxjs-interop';
import { TranslatePipe } from '@ngx-translate/core';
import { combineLatest, debounceTime, map, switchMap } from 'rxjs';
import { Department, Employee, LeaveBalance, LeaveType } from '../../../core/models/leave.model';
import { AuthService } from '../../../core/services/auth.service';
import { EmployeeService } from '../../../core/services/employee.service';
import { LeaveBalanceService } from '../services/leave-balance.service';
import { BalanceCardComponent } from '../../../shared/components/balance-card.component';
import { PaginationComponent } from '../../../shared/components/pagination.component';
import { ViewMode, ViewToggleComponent } from '../../../shared/components/view-toggle.component';
@Component({imports:[ReactiveFormsModule,TranslatePipe,BalanceCardComponent,PaginationComponent,ViewToggleComponent],changeDetection:ChangeDetectionStrategy.OnPush,templateUrl:'./leave-balance.component.html',styles:['th,td{padding:12px;border-bottom:1px solid var(--border);text-align:start}th{background:var(--background);color:var(--text-secondary);white-space:nowrap}']})
export class LeaveBalanceComponent {
 private readonly auth=inject(AuthService);private readonly directory=inject(EmployeeService);private readonly api=inject(LeaveBalanceService);
 readonly team=inject(ActivatedRoute).snapshot.data['team']===true;
 readonly employees=signal<Employee[]>([]);readonly departments=signal<Department[]>([]);readonly types=signal<LeaveType[]>([]);readonly balances=signal<LeaveBalance[]>([]);
 readonly loading=signal(true);readonly error=signal('');readonly mode=signal<ViewMode>('cards');readonly page=signal(1);readonly size=8;
 readonly currentYear=new Date().getFullYear();readonly years=[this.currentYear-1,this.currentYear,this.currentYear+1];
 readonly filters=inject(FormBuilder).nonNullable.group({year:this.currentYear,type:'',department:'',employee:''});
 readonly criteria=toSignal(this.filters.valueChanges.pipe(debounceTime(150),map(()=>this.filters.getRawValue())),{initialValue:this.filters.getRawValue()});
 readonly year=computed(()=>this.criteria().year);
 readonly scoped=computed(()=>this.employees().filter(e=>this.team?this.auth.canManage(e):e.id===this.auth.user().id));
 readonly filtered=computed(()=>{const f=this.criteria();const ids=new Set(this.scoped().filter(e=>(!f.department||e.departmentId===Number(f.department))&&(!f.employee||e.id===Number(f.employee))).map(e=>e.id));return this.balances().filter(b=>b.year===f.year&&ids.has(b.employeeId)&&(!f.type||b.leaveTypeId===Number(f.type)));});
 readonly currentPage=computed(()=>Math.min(this.page(),Math.max(1,Math.ceil(this.filtered().length/this.size))));
 readonly rows=computed(()=>this.filtered().slice((this.currentPage()-1)*this.size,this.currentPage()*this.size));
 constructor(){
   this.filters.valueChanges.pipe(takeUntilDestroyed()).subscribe(()=>this.page.set(1));
   combineLatest([this.directory.employees$,this.directory.departments$,this.directory.leaveTypes$,toObservable(this.year).pipe(switchMap(year=>this.api.getBalances(year)))])
    .pipe(takeUntilDestroyed()).subscribe({next:([employees,departments,types,balances])=>{this.employees.set(employees);this.departments.set(departments);this.types.set(types);this.balances.set(balances);this.loading.set(false);},error:()=>{this.error.set('loadFailed');this.loading.set(false);}});
 }
 selectEmployee(id:number):void{this.filters.patchValue({employee:String(id)});this.mode.set('cards');}
 name(id:number):string{return this.employees().find(e=>e.id===id)?.name??String(id);}
}
