import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
@Component({selector:'app-pagination',imports:[TranslatePipe],changeDetection:ChangeDetectionStrategy.OnPush,
templateUrl: './pagination.component.html'})
export class PaginationComponent {
  readonly total=input.required<number>(); readonly page=input.required<number>(); readonly size=input(8);
  readonly pages=computed(()=>Math.max(1,Math.ceil(this.total()/this.size())));
  readonly pageChange=output<number>();
}
