import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
export const managerGuard: CanActivateFn = () =>
  inject(AuthService).isManager() || inject(Router).createUrlTree(['/leave/my']);
