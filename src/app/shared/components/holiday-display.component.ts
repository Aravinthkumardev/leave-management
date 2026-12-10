import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { PublicHoliday } from '../../core/models/leave.model';
@Component({selector:'app-holiday-display',imports:[TranslatePipe],changeDetection:ChangeDetectionStrategy.OnPush,
template:`<section class="panel"><h2 class="font-semibold mb-3">{{ 'publicHolidays' | translate }}</h2>
@if(demo()){<p class="mb-3 text-sm" style="color:var(--warning)" role="status">{{ 'holidayDemo' | translate }}</p>}
@if(loading()){<p role="status">{{ 'holidayLoading' | translate }}</p>}
@else if(error()){<p role="alert">{{ 'holidayFailed' | translate }}</p>}
@else if(!holidays().length){<p>{{ 'empty' | translate }}</p>}
@else{<ul class="grid gap-2">@for(h of holidays();track h.date+'-'+h.name){<li class="flex justify-between gap-3 text-sm"><span dir="auto">{{ h.name }}</span><time [attr.datetime]="h.date">{{ h.date }}</time></li>}</ul>}</section>`})
export class HolidayDisplayComponent {readonly holidays=input.required<readonly PublicHoliday[]>();readonly demo=input(false);readonly loading=input(false);readonly error=input(false);}
