import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { shareReplay } from 'rxjs';
import { Department, Employee, LeaveType } from '../models/leave.model';
@Injectable({ providedIn: 'root' })
export class EmployeeService {
  private readonly http = inject(HttpClient);
  readonly employees$ = this.http.get<Employee[]>('/api/employees').pipe(shareReplay({ bufferSize: 1, refCount: false }));
  readonly departments$ = this.http.get<Department[]>('/api/departments').pipe(shareReplay({ bufferSize: 1, refCount: false }));
  readonly leaveTypes$ = this.http.get<LeaveType[]>('/api/leaveTypes').pipe(shareReplay({ bufferSize: 1, refCount: false }));
}
