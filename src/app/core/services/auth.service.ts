import { Injectable, computed, signal } from '@angular/core';
import { Employee, LeaveApplication } from '../models/leave.model';

export const DEMO_USERS: Employee[] = [
  { id: 1, name: 'Asha Rao', departmentId: 1, role: 'employee', managerId: 2 },
  { id: 2, name: 'Rahul Menon', departmentId: 1, role: 'manager' },
  { id: 4, name: 'Nikhil Kumar', departmentId: 2, role: 'admin' }
];

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly selected = signal(DEMO_USERS.find(u => String(u.id) === sessionStorage.getItem('demo-user')) ?? DEMO_USERS[0]);
  readonly user = this.selected.asReadonly();
  readonly isManager = computed(() => this.user().role !== 'employee');

  select(id: number): void {
    const user = DEMO_USERS.find(u => u.id === id);
    if (user) { this.selected.set(user); sessionStorage.setItem('demo-user', String(id)); }
  }
  canManage(employee: Employee): boolean {
    const user = this.user();
    return user.id !== employee.id && (user.role === 'admin' || (user.role === 'manager' && employee.managerId === user.id));
  }
  canView(leave: LeaveApplication, employees: Employee[]): boolean {
    return leave.employeeId === this.user().id || employees.some(e => e.id === leave.employeeId && this.canManage(e));
  }
}
