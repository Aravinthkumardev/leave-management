import { TestBed } from '@angular/core/testing';
import { provideTranslateService } from '@ngx-translate/core';
import { PaginationComponent } from './pagination.component';
describe('PaginationComponent',()=>{
 it('computes pages and emits the next page',async()=>{
  await TestBed.configureTestingModule({imports:[PaginationComponent],providers:[provideTranslateService()]}).compileComponents();
  const fixture=TestBed.createComponent(PaginationComponent);
  fixture.componentRef.setInput('total',17);fixture.componentRef.setInput('page',1);fixture.componentRef.setInput('size',8);
  let selected=0;fixture.componentInstance.pageChange.subscribe(page=>selected=page);
  fixture.detectChanges();
  const buttons=(fixture.nativeElement as HTMLElement).querySelectorAll('button');
  expect(fixture.componentInstance.pages()).toBe(3);expect(buttons[0].disabled).toBeTrue();
  buttons[1].click();expect(selected).toBe(2);
 });
});
