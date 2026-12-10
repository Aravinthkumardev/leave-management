import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
@Component({selector:'app-pagination',imports:[TranslatePipe],changeDetection:ChangeDetectionStrategy.OnPush,
template:`<nav class="flex flex-wrap justify-between items-center gap-3 py-4" [attr.aria-label]="'pagination' | translate">
<span>{{ 'page' | translate }} {{ page() }} / {{ pages() }} · {{ total() }} {{ 'records' | translate }}</span>
<div class="flex gap-2"><button type="button" [disabled]="page()<=1" (click)="pageChange.emit(page()-1)">{{ 'previous' | translate }}</button>
<button type="button" [disabled]="page()>=pages()" (click)="pageChange.emit(page()+1)">{{ 'next' | translate }}</button></div></nav>`})
export class PaginationComponent {
  readonly total=input.required<number>(); readonly page=input.required<number>(); readonly size=input(8);
  readonly pages=computed(()=>Math.max(1,Math.ceil(this.total()/this.size())));
  readonly pageChange=output<number>();
}
