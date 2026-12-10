import { Routes } from '@angular/router';
import { managerGuard } from '../../core/guards/manager.guard';
export const LEAVE_ROUTES: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
  { path: 'dashboard', loadComponent: () => import('./dashboard/leave-dashboard.component').then(m => m.LeaveDashboardComponent), data: { title: 'dashboard' } },
  { path: 'my', loadComponent: () => import('./applications/leave-list.component').then(m => m.LeaveListComponent), data: { title: 'myLeave' } },
  { path: 'my/balance', loadComponent: () => import('./balance/leave-balance.component').then(m => m.LeaveBalanceComponent), data: { title: 'myBalance' } },
  { path: 'my/create', loadComponent: () => import('./components/leave-form.component').then(m => m.LeaveFormComponent), data: { title: 'apply' } },
  { path: 'team', canActivate: [managerGuard], loadComponent: () => import('./applications/leave-list.component').then(m => m.LeaveListComponent), data: { title: 'teamLeave', team: true } },
  { path: 'team/balance', canActivate: [managerGuard], loadComponent: () => import('./balance/leave-balance.component').then(m => m.LeaveBalanceComponent), data: { title: 'teamBalance', team: true } },
  { path: 'team/create', canActivate: [managerGuard], loadComponent: () => import('./components/leave-form.component').then(m => m.LeaveFormComponent), data: { title: 'teamCreate', team: true } },
  { path: 'calendar', loadComponent: () => import('./calendar/leave-calendar.component').then(m => m.LeaveCalendarComponent), data: { title: 'calendar' } },
  { path: 'reports', loadComponent: () => import('./dashboard/leave-dashboard.component').then(m => m.LeaveDashboardComponent), data: { title: 'reports', report: true } },
  { path: ':id/view', loadComponent: () => import('./components/leave-detail.component').then(m => m.LeaveDetailComponent), data: { title: 'details' } },
  { path: ':id/edit', loadComponent: () => import('./components/leave-form.component').then(m => m.LeaveFormComponent), data: { title: 'edit' } }
];
