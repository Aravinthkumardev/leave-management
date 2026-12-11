import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { combineLatest, take } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Employee, LeaveApplication } from '../../../core/models/leave.model';
import { AuthService } from '../../../core/services/auth.service';
import { EmployeeService } from '../../../core/services/employee.service';
import { LeaveStatusComponent } from '../../../shared/components/leave-status.component';
import { LeaveService } from '../services/leave.service';
@Component({
  imports:[RouterLink,TranslatePipe,LeaveStatusComponent],changeDetection:ChangeDetectionStrategy.OnPush,
  template:`<h1 class="text-2xl font-semibold mb-5">{{ 'details' | translate }}</h1>
  @if (loading()) {<p class="panel">{{ 'loading' | translate }}</p>}
  @else if(error()) {<p class="panel" role="alert">{{ error() | translate }}</p>}
  @else {
    @if (record(); as leave) {
    <section class="panel max-w-3xl">
      <div class="flex flex-wrap items-center justify-between gap-3 mb-5"><h2 class="text-xl font-semibold">{{ ('type.'+leave.leaveTypeId) | translate }}</h2><app-leave-status [status]="leave.status" /></div>
      <dl class="grid sm:grid-cols-2 gap-5">
        <div><dt>{{ 'employee' | translate }}</dt><dd dir="auto">{{ name(leave.employeeId) }} · #{{ leave.employeeId }}</dd></div>
        <div><dt>{{ 'duration' | translate }}</dt><dd>{{ leave.days }} · {{ (leave.durationType === 'half' ? 'halfDay' : 'fullDay') | translate }}</dd></div>
        <div><dt>{{ 'startDate' | translate }}</dt><dd>{{ leave.startDate }}</dd></div>
        <div><dt>{{ 'endDate' | translate }}</dt><dd>{{ leave.endDate }}</dd></div>
        <div><dt>{{ 'appliedDate' | translate }}</dt><dd>{{ leave.appliedDate.slice(0,10) }}</dd></div>
        <div><dt>{{ 'approver' | translate }}</dt><dd>{{ leave.approverId ? name(leave.approverId) : '—' }}</dd></div>
        <div><dt>{{ 'decisionDate' | translate }}</dt><dd>{{ leave.decidedDate?.slice(0,10) || '—' }}</dd></div>
        <div><dt>{{ 'comments' | translate }}</dt><dd>{{ leave.comments || '—' }}</dd></div>
        <div class="sm:col-span-2"><dt>{{ 'reason' | translate }}</dt><dd class="whitespace-pre-wrap" dir="auto">{{ leave.reason }}</dd></div>
      </dl>
      <div class="flex flex-wrap items-center justify-end gap-3 mt-6">
        <a class="secondary-button" [routerLink]="own() ? '/leave/my' : '/leave/team'">{{ 'back' | translate }}</a>
        @if (leave.status === 'pending') {<a class="primary" [routerLink]="['/leave',leave.id,'edit']">{{ 'edit' | translate }}</a>}
      </div>
    </section>
    }
  }`,
  styles:['dt{color:var(--text-secondary);font-size:.85rem;margin-bottom:.35rem}dd{font-weight:500;overflow-wrap:anywhere}']
})
export class LeaveDetailComponent {
  private readonly auth=inject(AuthService);
  private readonly api=inject(LeaveService);
  private readonly employeesApi=inject(EmployeeService);
  readonly record=signal<LeaveApplication|null>(null);
  readonly employees=signal<Employee[]>([]);
  readonly loading=signal(true);
  readonly error=signal('');
  readonly own=computed(()=>this.record()?.employeeId===this.auth.user().id);
  constructor(){
    const id=Number(inject(ActivatedRoute).snapshot.paramMap.get('id'));
    combineLatest([this.api.get(id),this.employeesApi.employees$]).pipe(take(1),takeUntilDestroyed()).subscribe({
      next:([leave,employees])=>{this.employees.set(employees);if(this.auth.canView(leave,employees))this.record.set(leave);else this.error.set('unauthorized');this.loading.set(false);},
      error:()=>{this.error.set('loadFailed');this.loading.set(false);}
    });
  }
  name(id:number):string{return this.employees().find(e=>e.id===id)?.name??String(id);}
}
