import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { PublicHolidayService } from './public-holiday.service';

describe('PublicHolidayService', () => {
  let service: PublicHolidayService;
  let http: HttpTestingController;
  const url = 'https://date.nager.at/api/v3/PublicHolidays/2026/IN';
  beforeEach(() => {
    TestBed.configureTestingModule({providers:[provideHttpClient(), provideHttpClientTesting()]});
    service = TestBed.inject(PublicHolidayService);
    http = TestBed.inject(HttpTestingController);
  });
  afterEach(() => http.verify());
  it('shares and caches a successful request', () => {
    service.get(2026).subscribe(result => expect(result.length).toBe(0));
    service.get(2026).subscribe();
    http.expectOne(url).flush([]);
    service.get(2026).subscribe();
    http.expectNone(url);
  });
  it('evicts failed requests so they can be retried', () => {
    service.get(2026).subscribe({error: error => expect(error.status).toBe(503)});
    http.expectOne(url).flush('Unavailable',{status:503,statusText:'Unavailable'});
    service.get(2026).subscribe();
    http.expectOne(url).flush([]);
  });
});
