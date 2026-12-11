import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';
import { Department, Employee, LeaveType } from '../../core/models/leave.model';
import { DateRangePickerComponent } from './date-range-picker.component';

export function createLeaveFilters(builder:FormBuilder,scope='own'){
 return builder.nonNullable.group({scope,search:'',department:'',employee:'',type:'',status:'',from:'',to:''});
}
export type LeaveFilterForm=ReturnType<typeof createLeaveFilters>;

@Component({selector:'app-leave-filter',imports:[ReactiveFormsModule,TranslatePipe,DateRangePickerComponent],changeDetection:ChangeDetectionStrategy.OnPush,
templateUrl: './leave-filter.component.html'})
export class LeaveFilterComponent {
 readonly form=input.required<LeaveFilterForm>();readonly types=input<readonly LeaveType[]>([]);readonly departments=input<readonly Department[]>([]);readonly employees=input<readonly Employee[]>([]);
 readonly showSearch=input(false);readonly showPeople=input(false);readonly showScope=input(false);readonly showFilters=input(true);
 readonly scopeChange=output<void>();readonly reset=output<void>();
}
