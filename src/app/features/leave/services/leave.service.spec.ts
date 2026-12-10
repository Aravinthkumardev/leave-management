import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { LeaveService } from './leave.service';
describe('LeaveService',()=>{
 let service:LeaveService;let http:HttpTestingController;
 beforeEach(()=>{TestBed.configureTestingModule({providers:[provideHttpClient(),provideHttpClientTesting()]});service=TestBed.inject(LeaveService);http=TestBed.inject(HttpTestingController);});
 afterEach(()=>http.verify());
 it('loads applications with a typed GET',()=>{service.applications$.subscribe(rows=>expect(rows).toEqual([]));http.expectOne('/api/leaves').flush([]);});
 it('propagates a failed HTTP request',()=>{service.get(99).subscribe({error:e=>expect(e.status).toBe(404)});http.expectOne('/api/leaves/99').flush('Not found',{status:404,statusText:'Not found'});});
});
