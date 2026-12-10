import { DOCUMENT } from '@angular/common';
import { effect, inject, Injectable, signal } from '@angular/core';
@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly document = inject(DOCUMENT);
  readonly theme = signal<'light' | 'dark'>(localStorage.getItem('leave-theme') === 'dark' ? 'dark' : 'light');
  constructor() {
    effect(() => {
      this.document.documentElement.dataset['theme'] = this.theme();
      localStorage.setItem('leave-theme', this.theme());
    });
  }
  toggle(): void { this.theme.update(value => value === 'light' ? 'dark' : 'light'); }
}
