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
  templateUrl: './leave-detail.component.html',
  styleUrl: './leave-detail.component.css'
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
  readonly employeeNames = computed<Partial<Record<number, string>>>(() => Object.fromEntries(
    this.employees().map(employee => [employee.id, employee.name])
  ));
}
