import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { takeUntilDestroyed, toObservable, toSignal } from '@angular/core/rxjs-interop';
import { TranslatePipe } from '@ngx-translate/core';
import { catchError, combineLatest, map, of, startWith, switchMap, take, finalize } from 'rxjs';
import { Employee, LeaveApplication, LeaveDraft, LeaveType, PublicHoliday, DurationType } from '../../../core/models/leave.model';
import { EmployeeService } from '../../../core/services/employee.service';
import { AuthService } from '../../../core/services/auth.service';
import { DateRangePickerComponent } from '../../../shared/components/date-range-picker.component';
import { LeaveRequestService } from '../services/leave-request.service';
import { EmployeeSelectComponent } from '../../../shared/components/employee-select.component';
import { calculateBalance, hasAvailableBalance, hasOverlap, localToday, workingDays } from '../../../shared/utils/leave-policy';
import { leaveDateValidator } from '../../../shared/validators/leave.validators';
import { LeaveService } from '../services/leave.service';
import { PublicHolidayService } from '../services/public-holiday.service';

@Component({
  imports: [ReactiveFormsModule, RouterLink, TranslatePipe, EmployeeSelectComponent, DateRangePickerComponent],
  templateUrl: './leave-form.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class LeaveFormComponent {
  private readonly fb = inject(FormBuilder);
  private readonly destroyRef = inject(DestroyRef);
  private readonly requests = inject(LeaveRequestService);
  private readonly auth = inject(AuthService);
  private readonly employeesApi = inject(EmployeeService);
  private readonly leavesApi = inject(LeaveService);
  private readonly holidaysApi = inject(PublicHolidayService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  readonly id = this.route.snapshot.paramMap.has('id') ? Number(this.route.snapshot.paramMap.get('id')) : undefined;
  readonly editing = this.id !== undefined;
  readonly team = this.route.snapshot.data['team'] === true;
  readonly today = localToday();
  readonly record = signal<LeaveApplication | null>(null);
  readonly employees = signal<Employee[]>([]);
  readonly types = signal<LeaveType[]>([]);
  readonly leaves = signal<LeaveApplication[]>([]);
  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly loadError = signal('');
  readonly saveError = signal('');
  readonly form = this.fb.group({
    employeeId: this.fb.control<number | null>(this.team ? null : this.auth.user().id, Validators.required),
    leaveTypeId: this.fb.control<number | null>(null, Validators.required),
    startDate: this.fb.nonNullable.control('', Validators.required),
    endDate: this.fb.nonNullable.control('', Validators.required),
    durationType: this.fb.nonNullable.control<DurationType>('full', Validators.required),
    reason: this.fb.nonNullable.control('', [Validators.required, Validators.maxLength(500), Validators.pattern(/\S/)])
  }, {validators: leaveDateValidator()});
  readonly values = toSignal(this.form.valueChanges, { initialValue: this.form.getRawValue() });
  readonly year = computed(() => Number((this.values().startDate || this.today).slice(0, 4)));
  readonly holidayState = toSignal(toObservable(this.year).pipe(switchMap(year => this.holidaysApi.getResult(year).pipe(
    map(result => ({ year, data: result.data, demo: result.source === 'demo', loading: false, error: false })),
    catchError(() => of({ year, data: [] as PublicHoliday[], demo: false, loading: false, error: true })),
    startWith({ year, data: [] as PublicHoliday[], demo: false, loading: true, error: false })
  ))), {initialValue: {year: 0, data: [] as PublicHoliday[], demo: false, loading: true, error: false}});
  readonly employeeOptions = computed(() => this.employees().filter(e => this.auth.canManage(e)));
  readonly isTeamRecord = computed(() => this.team || (!!this.record() && this.record()!.employeeId !== this.auth.user().id));
  readonly selectedName = computed(() => this.employees().find(e => e.id === this.values().employeeId)?.name ?? this.auth.user().name);
  readonly days = computed(() => {
    const v = this.values(), holidays = this.holidayState();
    if (holidays.loading || holidays.error || holidays.year !== this.year()) return 0;
    return workingDays(v.startDate ?? '', v.endDate ?? '', v.durationType ?? 'full', holidays.data.map(h => h.date));
  });
  readonly balance = computed(() => {
    const v = this.values(), type = this.types().find(t => t.id === v.leaveTypeId);
    return type && v.employeeId ? calculateBalance(this.leaves(),v.employeeId,type,this.year(),this.id) : null;
  });
  readonly policyError = computed(() => {
    const v = this.values();
    if (!v.startDate || !v.endDate || !v.employeeId || !v.leaveTypeId || v.endDate < v.startDate || v.startDate < this.today || v.startDate.slice(0,4) !== v.endDate.slice(0,4) || (v.durationType === 'half' && v.startDate !== v.endDate)) return '';
    if (this.holidayState().loading || this.holidayState().error) return '';
    if (this.days() <= 0) return 'noWorkingDays';
    if (hasOverlap(this.leaves(),v.employeeId,v.startDate,v.endDate,this.id)) return 'overlap';
    if (!this.balance() || !hasAvailableBalance(this.days(),this.balance()!.available)) return 'insufficientBalance';
    return '';
  });
  constructor() {
    combineLatest([this.employeesApi.employees$,this.employeesApi.leaveTypes$,this.leavesApi.applications$,
      this.id === undefined ? of(null) : this.leavesApi.get(this.id)])
      .pipe(take(1),takeUntilDestroyed()).subscribe({
        next: ([employees, types, leaves, record]) => {
          this.employees.set(employees); this.types.set(types); this.leaves.set(leaves); this.record.set(record);
          if (record) {
            if (record.status !== 'pending' || !this.auth.canView(record,employees)) this.loadError.set('unauthorized');
            else this.form.patchValue(record);
          }
          if (this.team && !this.auth.isManager()) this.loadError.set('unauthorized');
          this.loading.set(false);
        },
        error: () => { this.loadError.set('loadFailed'); this.loading.set(false); }
      });
  }
  save(): void {
    this.form.markAllAsTouched();
    if (this.form.invalid || this.saving() || this.loading() || this.loadError() || this.policyError() ||
        this.holidayState().loading || this.holidayState().error || this.holidayState().year !== this.year()) return;
    const v = this.form.getRawValue();
    if (!v.employeeId || !v.leaveTypeId) return;
    const employee = this.employees().find(e => e.id === v.employeeId);
    if (!employee || (this.isTeamRecord() ? !this.auth.canManage(employee) : employee.id !== this.auth.user().id) ||
        (this.editing && (this.record()?.status !== 'pending' || this.record()?.employeeId !== employee.id))) {
      this.saveError.set('unauthorized'); return;
    }
    const draft: LeaveDraft = {...v, employeeId:v.employeeId, leaveTypeId:v.leaveTypeId, reason:v.reason.trim(),days:this.days()};
    this.saving.set(true); this.saveError.set('');
    this.requests.save(draft,this.id).pipe(takeUntilDestroyed(this.destroyRef),finalize(()=>this.saving.set(false))).subscribe({
      next: result => { void this.router.navigate(['/leave',result.id,'view']); },
      error: (error: unknown) => {
        const key = error instanceof Error ? error.message : '';
        const allowed = ['requiredFields','dateOrder','pastDate','crossYear','halfDayRange','unauthorized','noWorkingDays','overlap','insufficientBalance'];
        this.saveError.set(allowed.includes(key) ? key : 'saveFailed');
      }
    });
  }
}
