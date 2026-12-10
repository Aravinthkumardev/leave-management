import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';
import { localToday } from '../utils/leave-policy';

export function leaveDateValidator(today: () => string = localToday): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const start = control.get('startDate')?.value as string | undefined;
    const end = control.get('endDate')?.value as string | undefined;
    if (!start || !end) return null;
    if (end < start) return { dateOrder: true };
    if (start < today()) return { pastDate: true };
    if (start.slice(0, 4) !== end.slice(0, 4)) return { crossYear: true };
    if (control.get('durationType')?.value === 'half' && start !== end) return { halfDayRange: true };
    return null;
  };
}
