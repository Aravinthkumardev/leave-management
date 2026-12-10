import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { AuthService, DEMO_USERS } from '../core/services/auth.service';
import { ThemeService } from '../core/services/theme.service';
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
  private readonly translate = inject(TranslateService);
  readonly mobileOpen = signal(false);
  readonly language = signal(localStorage.getItem('leave-language') === 'ta' ? 'ta' : 'en');
  readonly links = [
    { path: 'dashboard', label: 'dashboard', icon: '▦', manager: false },
    { path: 'my', label: 'myLeave', icon: '▤', manager: false },
    { path: 'my/balance', label: 'myBalance', icon: '◷', manager: false },
    { path: 'team', label: 'teamLeave', icon: '▥', manager: true },
    { path: 'team/balance', label: 'teamBalance', icon: '▧', manager: true },
    { path: 'calendar', label: 'calendar', icon: '▣', manager: false },
    { path: 'reports', label: 'reports', icon: '▥', manager: false }
  ];
  constructor() { this.setLanguage(this.language()); }
  selectUser(id: string): void { this.auth.select(Number(id)); void this.router.navigateByUrl('/leave/dashboard'); }
  setLanguage(lang: string): void {
    this.language.set(lang === 'ta' ? 'ta' : 'en');
    this.translate.use(this.language()).subscribe();
    localStorage.setItem('leave-language', this.language());
  }
}
