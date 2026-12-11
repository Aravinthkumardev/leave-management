import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
@Component({selector:'app-stat-card',imports:[TranslatePipe],changeDetection:ChangeDetectionStrategy.OnPush,
templateUrl: './stat-card.component.html'})
export class StatCardComponent {readonly label=input.required<string>();readonly value=input.required<number>();readonly kind=input('primary');}
