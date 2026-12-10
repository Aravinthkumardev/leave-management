import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from '../services/auth.service';

// Demo identity only. Never attach it to third-party requests.
export const apiInterceptor: HttpInterceptorFn = (request, next) => {
  if (!request.url.startsWith('/api/')) return next(request);
  const user = inject(AuthService).user();
  return next(request.clone({ setHeaders: { 'X-Demo-User': String(user.id) } }));
};
