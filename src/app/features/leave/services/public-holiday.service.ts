import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable, catchError, shareReplay, throwError } from 'rxjs';
import { PublicHoliday } from '../../../core/models/leave.model';

@Injectable({ providedIn: 'root' })
export class PublicHolidayService {
  private readonly http = inject(HttpClient);
  private readonly cache = new Map<string, Observable<PublicHoliday[]>>();
  get(year: number, country = 'IN'): Observable<PublicHoliday[]> {
    const key = year + '/' + country.toUpperCase();
    const existing = this.cache.get(key);
    if (existing) return existing;
    const request = this.http.get<PublicHoliday[]>('https://date.nager.at/api/v3/PublicHolidays/' + key).pipe(
      catchError(error => { this.cache.delete(key); return throwError(() => error); }),
      shareReplay({ bufferSize: 1, refCount: false })
    );
    this.cache.set(key, request);
    return request;
  }
}
