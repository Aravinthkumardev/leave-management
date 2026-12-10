import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { TranslatePipe } from '@ngx-translate/core';
import { debounceTime, map } from 'rxjs';
import { Department, Employee, LeaveApplication, LeaveType } from '../../../core/models/leave.model';
import { AuthService } from '../../../core/services/auth.service';
import { LanguageService } from '../../../core/services/language.service';
import { DashboardService } from '../services/dashboard.service';
import { ReportService } from '../services/report.service';
import { LeaveFilterComponent, createLeaveFilters } from '../../../shared/components/leave-filter.component';
import { StatCardComponent } from '../../../shared/components/stat-card.component';
import { ChartPoint, LeaveChartComponent } from '../../../shared/components/leave-chart.component';
import { LeaveStatusComponent } from '../../../shared/components/leave-status.component';
import { PaginationComponent } from '../../../shared/components/pagination.component';
@Component({imports:[LeaveFilterComponent,ReactiveFormsModule,RouterLink,TranslatePipe,StatCardComponent,LeaveChartComponent,LeaveStatusComponent,PaginationComponent],changeDetection:ChangeDetectionStrategy.OnPush,templateUrl:'./leave-dashboard.component.html',styles:['th,td{text-align:start;padding:12px;border-bottom:1px solid var(--border)}th{color:var(--text-secondary);background:var(--background);white-space:nowrap}']})
export class LeaveDashboardComponent {
 readonly auth=inject(AuthService);private readonly locale=inject(LanguageService);private readonly dashboard=inject(DashboardService);private readonly reports=inject(ReportService);
 readonly report=inject(ActivatedRoute).snapshot.data['report']===true;
 readonly data=signal<{employees:Employee[];departments:Department[];types:LeaveType[];leaves:LeaveApplication[]}>({employees:[],departments:[],types:[],leaves:[]});
 readonly loading=signal(true);readonly error=signal('');readonly page=signal(1);readonly pageSize=8;readonly year=new Date().getFullYear();
 readonly filters=createLeaveFilters(inject(FormBuilder),this.auth.isManager()?'team':'own');
 readonly criteria=toSignal(this.filters.valueChanges.pipe(debounceTime(150),map(()=>this.filters.getRawValue())),{initialValue:this.filters.getRawValue()});
 readonly scoped=computed(()=>this.data().employees.filter(e=>this.auth.isManager()&&this.criteria().scope==='team'?this.auth.canManage(e):e.id===this.auth.user().id));
 readonly selectedEmployees=computed(()=>{const f=this.criteria();return this.scoped().filter(e=>(!f.employee||e.id===Number(f.employee))&&(!f.department||e.departmentId===Number(f.department)));});
 readonly filtered=computed(()=>this.reports.filter(this.data().leaves,this.scoped(),this.criteria()));
 readonly stats=computed(()=>this.dashboard.summarize(this.filtered(),this.selectedEmployees(),this.data().types.filter(t=>!this.criteria().type||t.id===Number(this.criteria().type)),this.data().leaves,this.year));
 readonly monthly=computed<ChartPoint[]>(()=>{
  const lang=this.locale.language(),counts=new Map<string,number>();
  for(const l of this.filtered()){const key=l.startDate.slice(0,7);counts.set(key,(counts.get(key)??0)+1);}
  return [...counts.entries()].sort(([a],[b])=>a.localeCompare(b)).map(([key,value])=>({label:new Intl.DateTimeFormat(lang,{month:'short',year:'numeric',timeZone:'UTC'}).format(new Date(key+'-01T00:00:00Z')),value}));
 });
 readonly byType=computed<ChartPoint[]>(()=>this.data().types.map(t=>({label:'type.'+t.id,translate:true,value:this.filtered().filter(l=>l.leaveTypeId===t.id).length})));
 readonly byStatus=computed<ChartPoint[]>(()=>['pending','approved','rejected','cancelled'].map(s=>({label:s,translate:true,value:this.filtered().filter(l=>l.status===s).length})));
 readonly byDepartment=computed<ChartPoint[]>(()=>this.data().departments.map(d=>({label:'departmentNames.'+d.id,translate:true,value:this.filtered().filter(l=>this.data().employees.some(e=>e.id===l.employeeId&&e.departmentId===d.id)).length})));
 readonly currentPage=computed(()=>Math.min(this.page(),Math.max(1,Math.ceil(this.filtered().length/this.pageSize))));
 readonly rows=computed(()=>this.filtered().slice((this.currentPage()-1)*this.pageSize,this.currentPage()*this.pageSize));
 constructor(){
  this.filters.valueChanges.pipe(takeUntilDestroyed()).subscribe(()=>this.page.set(1));
  this.dashboard.data$.pipe(takeUntilDestroyed()).subscribe({next:data=>{this.data.set(data);this.loading.set(false);},error:()=>{this.error.set('loadFailed');this.loading.set(false);}});
 }
 changeScope(){this.filters.patchValue({department:'',employee:''});}
 reset(){this.filters.reset({scope:this.auth.isManager()?'team':'own'});}
 name(id:number){return this.data().employees.find(e=>e.id===id)?.name??String(id);}
}
