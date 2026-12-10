import { ChangeDetectionStrategy, ChangeDetectorRef, Component, forwardRef, inject, input } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';
import { Employee } from '../../core/models/leave.model';

@Component({
  selector: 'app-employee-select',
  imports: [TranslatePipe],
  providers: [{provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => EmployeeSelectComponent), multi: true}],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<select class="w-full" [attr.aria-label]="'employee' | translate" [disabled]="disabled" [value]="value ?? ''" (change)="choose($event)" (blur)="touch()">
    <option value="">{{ 'selectEmployee' | translate }}</option>
    @for (employee of employees(); track employee.id) { <option [value]="employee.id">{{ employee.name }}</option> }
  </select>`
})
export class EmployeeSelectComponent implements ControlValueAccessor {
  readonly employees = input.required<readonly Employee[]>();
  private readonly cdr = inject(ChangeDetectorRef);
  value: number | null = null;
  disabled = false;
  private change: (value: number | null) => void = () => {};
  touch: () => void = () => {};
  writeValue(value: number | null): void { this.value = value; this.cdr.markForCheck(); }
  registerOnChange(fn: (value: number | null) => void): void { this.change = fn; }
  registerOnTouched(fn: () => void): void { this.touch = fn; }
  setDisabledState(disabled: boolean): void { this.disabled = disabled; this.cdr.markForCheck(); }
  choose(event: Event): void {
    const raw = (event.target as HTMLSelectElement).value;
    this.value = raw ? Number(raw) : null;
    this.change(this.value);
  }
}
