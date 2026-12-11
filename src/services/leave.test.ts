import {describe,expect,it} from 'vitest';
import {calculateLeaveDays,leaveBalance} from './leave';

describe('leave calculations',()=>{
 const rules={count_weekends:false,count_public_holidays:false,public_holidays:['2026-12-09'],half_day_allowed:true};
 it('counts working days while applying configured weekend and holiday rules',()=>expect(calculateLeaveDays('2026-12-07','2026-12-11',1,rules)).toBe(4));
 it('supports half-day leave',()=>expect(calculateLeaveDays('2026-12-10','2026-12-10',0.5,rules)).toBe(0.5));
 it('requires explicit rules instead of inventing a company policy',()=>expect(()=>calculateLeaveDays('2026-12-10','2026-12-10',1,{})).toThrow(/Configure/));
 it('deducts only approved applications from the balance',()=>expect(leaveBalance(14,[{requested_days:2,status:'approved'},{requested_days:1,status:'pending'},{requested_days:4,status:'rejected'}],'annual')).toEqual({entitlement:14,accrued:14,used:2,pending:1,remaining:12}));
 it('accrues monthly entitlements proportionally through the current month',()=>expect(leaveBalance(12,[],'monthly',new Date('2026-03-01T00:00:00Z')).accrued).toBe(3));
});
