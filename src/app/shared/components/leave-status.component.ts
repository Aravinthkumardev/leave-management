import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { LeaveStatus } from '../../core/models/leave.model';
@Component({selector:'app-leave-status',imports:[TranslatePipe],changeDetection:ChangeDetectionStrategy.OnPush,
template:'<span class="status" [attr.data-status]="status()">{{ status() | translate }}</span>',
styles:[`.status{display:inline-flex;border-radius:99px;padding:4px 10px;font-size:.8rem;font-weight:600;background:color-mix(in srgb,var(--secondary) 12%,var(--surface));color:var(--text-secondary)}.status[data-status=approved]{color:var(--success);background:color-mix(in srgb,var(--success) 12%,var(--surface))}.status[data-status=pending]{color:var(--warning);background:color-mix(in srgb,var(--warning) 12%,var(--surface))}.status[data-status=rejected]{color:var(--danger);background:color-mix(in srgb,var(--danger) 12%,var(--surface))}`]})
export class LeaveStatusComponent {readonly status=input.required<LeaveStatus>();}
