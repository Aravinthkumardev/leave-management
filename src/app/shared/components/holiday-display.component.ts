import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { PublicHoliday } from '../../core/models/leave.model';
@Component({selector:'app-holiday-display',imports:[TranslatePipe],changeDetection:ChangeDetectionStrategy.OnPush,
templateUrl: './holiday-display.component.html'})
export class HolidayDisplayComponent {readonly holidays=input.required<readonly PublicHoliday[]>();readonly demo=input(false);readonly loading=input(false);readonly error=input(false);}
