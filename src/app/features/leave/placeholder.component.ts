import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
@Component({
  imports: [TranslatePipe],
  template: '<h1 class="text-2xl font-semibold mb-4">{{ title | translate }}</h1><section class="panel">{{ "comingSoon" | translate }}</section>',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PlaceholderComponent {
  readonly title: string = inject(ActivatedRoute).snapshot.data['title'];
}
