import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
export type ViewMode='table'|'cards';
@Component({selector:'app-view-toggle',imports:[TranslatePipe],changeDetection:ChangeDetectionStrategy.OnPush,
templateUrl: './view-toggle.component.html'})
export class ViewToggleComponent { readonly mode=input.required<ViewMode>(); readonly change=output<ViewMode>(); }
