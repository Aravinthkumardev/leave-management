import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';
@Component({
 selector:'app-date-range-picker', imports:[ReactiveFormsModule,TranslatePipe],
 changeDetection:ChangeDetectionStrategy.OnPush,
 template:`<div class="grid gap-3 sm:grid-cols-2">
 <label class="grid gap-1">{{ 'startDate' | translate }} @if(required()){<span aria-hidden="true">*</span>}<input type="date" [formControl]="start()" [attr.min]="min()||null" [attr.aria-required]="required()" /></label>
 <label class="grid gap-1">{{ 'endDate' | translate }} @if(required()){<span aria-hidden="true">*</span>}<input type="date" [formControl]="end()" [attr.min]="start().value||min()||null" [attr.aria-required]="required()" /></label>
 </div>`
})
export class DateRangePickerComponent {
 readonly start=input.required<FormControl<string>>();
 readonly end=input.required<FormControl<string>>();
 readonly min=input('');
 readonly required=input(false);
}
