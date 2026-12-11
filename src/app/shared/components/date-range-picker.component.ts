import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';
@Component({
 selector:'app-date-range-picker', imports:[ReactiveFormsModule,TranslatePipe],
 changeDetection:ChangeDetectionStrategy.OnPush,
 templateUrl: './date-range-picker.component.html'
})
export class DateRangePickerComponent {
 readonly start=input.required<FormControl<string>>();
 readonly end=input.required<FormControl<string>>();
 readonly min=input('');
 readonly required=input(false);
}
