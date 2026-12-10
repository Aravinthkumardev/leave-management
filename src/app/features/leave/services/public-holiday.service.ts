import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable, catchError, map, of, shareReplay, throwError, timeout } from 'rxjs';
import { PublicHoliday } from '../../../core/models/leave.model';

export interface HolidayResult { data: PublicHoliday[]; source: 'api' | 'demo'; }

@Injectable({ providedIn: 'root' })
export class PublicHolidayService {
  private readonly http = inject(HttpClient);
  private readonly cache = new Map<string, Observable<HolidayResult>>();
  get(year: number, country = 'IN'): Observable<PublicHoliday[]> { return this.getResult(year,country).pipe(map(r=>r.data)); }
  getResult(year: number, country = 'IN'): Observable<HolidayResult> {
    const code=country.toUpperCase(), key=year+'/'+code;
    const existing=this.cache.get(key);
    if(existing)return existing;
    const request=this.http.get<PublicHoliday[]>('https://date.nager.at/api/v3/PublicHolidays/'+key).pipe(
      timeout(8000),
      map((data):HolidayResult=>({data:data.filter(h=>h.global),source:'api'})),
      catchError(error=>{
        this.cache.delete(key);
        if(code!=='IN')return throwError(()=>error);
        // Explicit demonstration policy, not an exhaustive statutory holiday list.
        const dates=[['01-26','Republic Day'],['08-15','Independence Day'],['10-02','Gandhi Jayanti'],['12-25','Christmas Day']];
        return of<HolidayResult>({source:'demo',data:dates.map(([date,name])=>({date:year+'-'+date,name,localName:name,countryCode:code,global:true}))});
      }),
      shareReplay({bufferSize:1,refCount:false})
    );
    this.cache.set(key,request);
    return request;
  }
}
