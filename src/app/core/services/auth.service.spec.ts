import { TestBed } from '@angular/core/testing';
import { AuthService } from './auth.service';
describe('AuthService',()=>{
  beforeEach(()=>{sessionStorage.removeItem('demo-user');TestBed.configureTestingModule({});});
  afterEach(()=>sessionStorage.removeItem('demo-user'));
  it('restricts employee access and allows only assigned reports for managers',()=>{
    const auth=TestBed.inject(AuthService);
    const report={id:3,name:'Meera',departmentId:1,role:'employee' as const,managerId:2};
    const other={id:5,name:'Priya',departmentId:3,role:'employee' as const};
    expect(auth.canManage(report)).toBeFalse();
    auth.select(2);expect(auth.canManage(report)).toBeTrue();expect(auth.canManage(other)).toBeFalse();
    auth.select(4);expect(auth.canManage(other)).toBeTrue();
  });
});
