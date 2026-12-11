import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
export type ViewMode='table'|'cards';
@Component({selector:'app-view-toggle',imports:[TranslatePipe],changeDetection:ChangeDetectionStrategy.OnPush,
template:`<div class="flex flex-wrap gap-2"><button type="button" [attr.aria-pressed]="mode()==='table'" [class.primary]="mode()==='table'" (click)="change.emit('table')">{{ 'tableView' | translate }}</button><button type="button" [attr.aria-pressed]="mode()==='cards'" [class.primary]="mode()==='cards'" (click)="change.emit('cards')">{{ 'cardView' | translate }}</button></div>`})
export class ViewToggleComponent { readonly mode=input.required<ViewMode>(); readonly change=output<ViewMode>(); }
