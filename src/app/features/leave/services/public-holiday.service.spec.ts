import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { PublicHolidayService } from './public-holiday.service';
describe('PublicHolidayService', () => {
 let service:PublicHolidayService;let http:HttpTestingController;
 const url='https://date.nager.at/api/v3/PublicHolidays/2026/IN';
 beforeEach(()=>{TestBed.configureTestingModule({providers:[provideHttpClient(),provideHttpClientTesting()]});service=TestBed.inject(PublicHolidayService);http=TestBed.inject(HttpTestingController);});
 afterEach(()=>http.verify());
 it('shares and caches a successful request',()=>{
  service.getResult(2026).subscribe(r=>expect(r.source).toBe('api'));service.get(2026).subscribe();
  http.expectOne(url).flush([]);service.get(2026).subscribe();http.expectNone(url);
 });
 it('labels India fallback and allows retry',()=>{
  service.getResult(2026).subscribe(r=>{expect(r.source).toBe('demo');expect(r.data.some(h=>h.date==='2026-12-25')).toBeTrue();});
  http.expectOne(url).flush('Unavailable',{status:503,statusText:'Unavailable'});
  service.getResult(2026).subscribe(r=>expect(r.source).toBe('api'));http.expectOne(url).flush([]);
 });
 it('propagates errors for countries without a fallback',()=>{
  service.get(2026,'US').subscribe({error:e=>expect(e.status).toBe(503)});
  http.expectOne('https://date.nager.at/api/v3/PublicHolidays/2026/US').flush('Unavailable',{status:503,statusText:'Unavailable'});
 });
});
