import { Injectable, inject } from '@angular/core';
import { combineLatest, map } from 'rxjs';
import { EmployeeService } from '../../../core/services/employee.service';
import { LeaveService } from './leave.service';
import { calculateBalance } from '../../../shared/utils/leave-policy';

@Injectable({providedIn:'root'})
export class LeaveBalanceService {
  private readonly directory=inject(EmployeeService);
  private readonly leaves=inject(LeaveService);
  getBalances(year:number){
    return combineLatest([this.directory.employees$,this.directory.leaveTypes$,this.leaves.applications$]).pipe(
      map(([employees,types,leaves])=>employees.flatMap(employee=>types.map(type=>calculateBalance(leaves,employee.id,type,year))))
    );
  }
}
