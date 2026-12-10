import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { AuthService, DEMO_USERS } from '../core/services/auth.service';
import { ThemeService } from '../core/services/theme.service';
import { LanguageService } from '../core/services/language.service';
@Component({
  imports: [RouterOutlet, RouterLink, RouterLinkActive, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './shell.component.html',
  styleUrl: './shell.component.css'
})
export class ShellComponent {
  readonly auth = inject(AuthService);
  readonly theme = inject(ThemeService);
  readonly users = DEMO_USERS;
  private readonly router = inject(Router);
  readonly locale = inject(LanguageService);
  readonly mobileOpen = signal(false);
  readonly language = this.locale.language;
  readonly links = [
    { path: 'dashboard', label: 'dashboard', icon: '▦', manager: false },
    { path: 'my', label: 'myLeave', icon: '▤', manager: false },
    { path: 'my/balance', label: 'myBalance', icon: '◷', manager: false },
    { path: 'team', label: 'teamLeave', icon: '▥', manager: true },
    { path: 'team/balance', label: 'teamBalance', icon: '▧', manager: true },
    { path: 'calendar', label: 'calendar', icon: '▣', manager: false },
    { path: 'reports', label: 'reports', icon: '▥', manager: false }
  ];
  selectUser(id: string): void { this.auth.select(Number(id)); void this.router.navigateByUrl('/leave/dashboard'); }
  selectValue(event: Event): string { return (event.target as HTMLSelectElement).value; }
  setLanguage(lang: string): void { this.locale.setLanguage(lang); }
}
