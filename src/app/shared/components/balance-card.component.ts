import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { LeaveBalance } from '../../core/models/leave.model';
@Component({selector:'app-balance-card',imports:[TranslatePipe],changeDetection:ChangeDetectionStrategy.OnPush,
templateUrl: './balance-card.component.html',styleUrl: './balance-card.component.css'})
export class BalanceCardComponent {
 readonly balance=input.required<LeaveBalance>();
 readonly percent=computed(()=>Math.min(100,Math.max(0,Math.round(this.balance().allocated?(this.balance().used+this.balance().pending)/this.balance().allocated*100:0))));
}
