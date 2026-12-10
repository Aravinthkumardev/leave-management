import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { takeUntilDestroyed, toObservable, toSignal } from '@angular/core/rxjs-interop';
import { TranslatePipe } from '@ngx-translate/core';
import { catchError, combineLatest, map, of, startWith, switchMap } from 'rxjs';
import { Employee, LeaveApplication, PublicHoliday } from '../../../core/models/leave.model';
import { AuthService } from '../../../core/services/auth.service';
import { EmployeeService } from '../../../core/services/employee.service';
import { LanguageService } from '../../../core/services/language.service';
import { LeaveService } from '../services/leave.service';
import { PublicHolidayService } from '../services/public-holiday.service';
import { HolidayDisplayComponent } from '../../../shared/components/holiday-display.component';
import { LeaveStatusComponent } from '../../../shared/components/leave-status.component';
@Component({imports:[RouterLink,TranslatePipe,HolidayDisplayComponent,LeaveStatusComponent],changeDetection:ChangeDetectionStrategy.OnPush,templateUrl:'./leave-calendar.component.html',styleUrl:'./leave-calendar.component.css'})
export class LeaveCalendarComponent {
 private readonly auth=inject(AuthService);private readonly directory=inject(EmployeeService);private readonly api=inject(LeaveService);private readonly holidayApi=inject(PublicHolidayService);private readonly locale=inject(LanguageService);
 readonly month=signal(new Date(Date.UTC(new Date().getFullYear(),new Date().getMonth(),1)));
 readonly year=computed(()=>this.month().getUTCFullYear());
 readonly title=computed(()=>new Intl.DateTimeFormat(this.locale.language(),{month:'long',year:'numeric',timeZone:'UTC'}).format(this.month()));
 readonly weekdays=computed(()=>Array.from({length:7},(_,i)=>new Intl.DateTimeFormat(this.locale.language(),{weekday:'short',timeZone:'UTC'}).format(new Date(Date.UTC(2026,10,1+i)))));
 readonly employees=signal<Employee[]>([]);readonly applications=signal<LeaveApplication[]>([]);
 readonly loading=signal(true);readonly error=signal('');
 readonly holidayState=toSignal(toObservable(this.year).pipe(switchMap(year=>this.holidayApi.getResult(year).pipe(
  map(r=>({data:r.data,demo:r.source==='demo',loading:false,error:false})),
  catchError(()=>of({data:[] as PublicHoliday[],demo:false,loading:false,error:true})),
  startWith({data:[] as PublicHoliday[],demo:false,loading:true,error:false})
 ))),{initialValue:{data:[] as PublicHoliday[],demo:false,loading:true,error:false}});
 readonly visible=computed(()=>this.applications().filter(l=>this.auth.canView(l,this.employees())&&(l.status==='approved'||l.status==='pending')));
 readonly monthHolidays=computed(()=>this.holidayState().data.filter(h=>h.date.startsWith(this.month().toISOString().slice(0,7))));
 readonly cells=computed(()=>{
  const month=this.month(),first=month.getUTCDay(),days=new Date(Date.UTC(this.year(),month.getUTCMonth()+1,0)).getUTCDate();
  return Array.from({length:Math.ceil((first+days)/7)*7},(_,i)=>{
   const day=i-first+1,inside=day>=1&&day<=days;
   const calendarDate=new Date(Date.UTC(this.year(),month.getUTCMonth(),day));
   const date=calendarDate.toISOString().slice(0,10),workingDay=calendarDate.getUTCDay()!==0&&calendarDate.getUTCDay()!==6&&!this.monthHolidays().some(h=>h.date===date);
   return {date,day,inside,holidays:inside?this.monthHolidays().filter(h=>h.date===date):[],leaves:inside&&workingDay?this.visible().filter(l=>l.startDate<=date&&l.endDate>=date):[]};
  });
 });
 constructor(){combineLatest([this.api.applications$,this.directory.employees$]).pipe(takeUntilDestroyed()).subscribe({next:([leaves,employees])=>{this.applications.set(leaves);this.employees.set(employees);this.loading.set(false);},error:()=>{this.error.set('loadFailed');this.loading.set(false);}});}
 move(delta:number){this.month.update(m=>new Date(Date.UTC(m.getUTCFullYear(),m.getUTCMonth()+delta,1)));}
 reset(){const now=new Date();this.month.set(new Date(Date.UTC(now.getFullYear(),now.getMonth(),1)));}
 name(id:number){return this.employees().find(e=>e.id===id)?.name??String(id);}
}
