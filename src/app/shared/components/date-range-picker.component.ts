import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';
@Component({
 selector:'app-date-range-picker', imports:[ReactiveFormsModule,TranslatePipe],
 changeDetection:ChangeDetectionStrategy.OnPush,
 template:`<div class="date-grid">
 <label class="field"><span class="field-label">{{ 'startDate' | translate }}@if(required()){<span class="required-mark" aria-hidden="true">*</span>}</span><input type="date" [formControl]="start()" [attr.min]="min()||null" [attr.aria-required]="required()" /></label>
 <label class="field"><span class="field-label">{{ 'endDate' | translate }}@if(required()){<span class="required-mark" aria-hidden="true">*</span>}</span><input type="date" [formControl]="end()" [attr.min]="start().value||min()||null" [attr.aria-required]="required()" /></label>
 </div>`
})
export class DateRangePickerComponent {
 readonly start=input.required<FormControl<string>>();
 readonly end=input.required<FormControl<string>>();
 readonly min=input('');
 readonly required=input(false);
}
