import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { LeaveBalance } from '../../core/models/leave.model';
@Component({selector:'app-balance-card',imports:[TranslatePipe],changeDetection:ChangeDetectionStrategy.OnPush,
template:`<article class="panel grid gap-4 h-full min-w-0">
<div class="flex justify-between gap-3 items-start"><h3 class="font-semibold">{{ ('type.'+balance().leaveTypeId) | translate }}</h3><span class="text-xs" style="color:var(--text-secondary)">{{ balance().year }}</span></div>
<div><div class="text-3xl font-semibold" style="color:var(--primary)">{{ balance().available }}</div><span class="text-sm">{{ 'available' | translate }}</span></div>
<div class="grid grid-cols-3 gap-2 text-xs break-words"><div><strong>{{ balance().allocated }}</strong><p>{{ 'allocated' | translate }}</p></div><div><strong>{{ balance().used }}</strong><p>{{ 'used' | translate }}</p></div><div><strong>{{ balance().pending }}</strong><p>{{ 'pending' | translate }}</p></div></div>
<div><div class="track" role="progressbar" [attr.aria-label]="'utilization' | translate" [attr.aria-valuenow]="percent()" aria-valuemin="0" aria-valuemax="100"><span [style.width.%]="percent()"></span></div><p class="text-xs mt-2">{{ 'utilization' | translate }} · {{ percent() }}%</p></div>
</article>`,styles:['.track{height:8px;border-radius:99px;background:var(--border);overflow:hidden}.track span{display:block;height:100%;background:var(--primary);border-radius:inherit}']})
export class BalanceCardComponent {
 readonly balance=input.required<LeaveBalance>();
 readonly percent=computed(()=>Math.min(100,Math.max(0,Math.round(this.balance().allocated?(this.balance().used+this.balance().pending)/this.balance().allocated*100:0))));
}
