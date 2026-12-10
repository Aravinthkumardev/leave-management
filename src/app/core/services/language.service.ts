import { DOCUMENT } from '@angular/common';
import { Injectable, inject, signal } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
export type AppLanguage = 'en' | 'ar';

@Injectable({providedIn: 'root'})
export class LanguageService {
  private readonly document = inject(DOCUMENT);
  private readonly translate = inject(TranslateService);
  private readonly selected = signal<AppLanguage>(localStorage.getItem('leave-language') === 'ar' ? 'ar' : 'en');
  readonly language = this.selected.asReadonly();
  constructor() { this.setLanguage(this.selected()); }
  setLanguage(value: string): void {
    const language: AppLanguage = value === 'ar' ? 'ar' : 'en';
    this.selected.set(language);
    this.document.documentElement.lang = language;
    this.document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
    localStorage.setItem('leave-language', language);
    this.translate.use(language).subscribe({error: () => {
      // The English fallback is configured in app.config.ts.
    }});
  }
}
