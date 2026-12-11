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
template:`<section class="panel mb-4"><form [formGroup]="form()" class="field-grid">
@if(showScope()){<label class="field"><span class="field-label">{{ 'scope' | translate }}</span><select formControlName="scope" (change)="scopeChange.emit()"><option value="own">{{ 'ownScope' | translate }}</option><option value="team">{{ 'teamScope' | translate }}</option></select></label>}
@if(showFilters()){
@if(showSearch()){<label class="field"><span class="field-label">{{ 'search' | translate }}</span><input type="search" formControlName="search" [placeholder]="'search' | translate" /></label>}
<label class="field"><span class="field-label">{{ 'status' | translate }}</span><select formControlName="status"><option value="">{{ 'all' | translate }}</option>@for(s of ['pending','approved','rejected','cancelled'];track s){<option [value]="s">{{ s | translate }}</option>}</select></label>
<label class="field"><span class="field-label">{{ 'leaveType' | translate }}</span><select formControlName="type"><option value="">{{ 'all' | translate }}</option>@for(t of types();track t.id){<option [value]="t.id">{{ ('type.'+t.id) | translate }}</option>}</select></label>
@if(showPeople()){
<label class="field"><span class="field-label">{{ 'department' | translate }}</span><select formControlName="department"><option value="">{{ 'all' | translate }}</option>@for(d of departments();track d.id){<option [value]="d.id">{{ ('departmentNames.'+d.id) | translate }}</option>}</select></label>
<label class="field"><span class="field-label">{{ 'employee' | translate }}</span><select formControlName="employee"><option value="">{{ 'all' | translate }}</option>@for(e of employees();track e.id){<option [value]="e.id">{{ e.name }}</option>}</select></label>
}
<app-date-range-picker class="filter-dates" [start]="form().controls.from" [end]="form().controls.to" />
<div class="filter-action"><button type="button" (click)="reset.emit()">{{ 'reset' | translate }}</button></div>
}
</form></section>`})
export class LeaveFilterComponent {
 readonly form=input.required<LeaveFilterForm>();readonly types=input<readonly LeaveType[]>([]);readonly departments=input<readonly Department[]>([]);readonly employees=input<readonly Employee[]>([]);
 readonly showSearch=input(false);readonly showPeople=input(false);readonly showScope=input(false);readonly showFilters=input(true);
 readonly scopeChange=output<void>();readonly reset=output<void>();
}
