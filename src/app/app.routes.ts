import { Routes } from '@angular/router';
export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'leave/dashboard' },
  { path: 'leave', loadComponent: () => import('./layout/shell.component').then(m => m.ShellComponent),
    loadChildren: () => import('./features/leave/leave.routes').then(m => m.LEAVE_ROUTES) },
  { path: '**', redirectTo: 'leave/dashboard' }
];
