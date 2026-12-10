import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { BehaviorSubject, switchMap, shareReplay, tap } from 'rxjs';
import { LeaveApplication, LeaveDraft } from '../../../core/models/leave.model';
@Injectable({ providedIn: 'root' })
export class LeaveService {
  private readonly http = inject(HttpClient);
  private readonly refresh$ = new BehaviorSubject<void>(undefined);
  readonly applications$ = this.refresh$.pipe(switchMap(() => this.http.get<LeaveApplication[]>('/api/leaves')), shareReplay({ bufferSize: 1, refCount: true }));
  refresh(): void { this.refresh$.next(); }
  list() { return this.http.get<LeaveApplication[]>('/api/leaves'); }
  get(id: number) { return this.http.get<LeaveApplication>('/api/leaves/' + id); }
  create(draft: LeaveDraft) {
    return this.http.post<LeaveApplication>('/api/leaves', { ...draft, status: 'pending', appliedDate: new Date().toISOString() }).pipe(tap(() => this.refresh()));
  }
  update(id: number, changes: Partial<Omit<LeaveApplication, 'id'>>) {
    return this.http.patch<LeaveApplication>('/api/leaves/' + id, changes).pipe(tap(() => this.refresh()));
  }
}
