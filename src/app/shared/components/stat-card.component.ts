import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
@Component({selector:'app-stat-card',imports:[TranslatePipe],changeDetection:ChangeDetectionStrategy.OnPush,
template:`<article class="panel grid gap-2 h-full min-w-0"><span class="text-sm" style="color:var(--text-secondary)">{{ label() | translate }}</span><strong class="text-3xl" [style.color]="'var(--'+kind()+')'">{{ value() }}</strong></article>`})
export class StatCardComponent {readonly label=input.required<string>();readonly value=input.required<number>();readonly kind=input('primary');}
