import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { LeaveStatus } from '../../core/models/leave.model';
@Component({selector:'app-leave-status',imports:[TranslatePipe],changeDetection:ChangeDetectionStrategy.OnPush,
templateUrl: './leave-status.component.html',
styleUrl: './leave-status.component.css'})
export class LeaveStatusComponent {readonly status=input.required<LeaveStatus>();}
