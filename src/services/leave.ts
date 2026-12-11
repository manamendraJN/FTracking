export type LeaveRules={count_weekends?:boolean|null;count_public_holidays?:boolean|null;public_holidays?:string[];half_day_allowed?:boolean;annual_entitlement?:number|null;accrual_method?:'annual'|'monthly'|'none'};

export function calculateLeaveDays(start:string,end:string,fraction:number,rules:LeaveRules):number{
 rules=rules??{};
 if(typeof rules.count_weekends!=='boolean'||typeof rules.count_public_holidays!=='boolean')throw new Error('Configure weekend and public-holiday counting rules for this leave type.');
 const from=new Date(`${start}T00:00:00Z`);const to=new Date(`${end}T00:00:00Z`);
 if(!Number.isFinite(from.getTime())||!Number.isFinite(to.getTime())||to<from)throw new Error('Enter a valid leave date range.');
 if(fraction!==0.5&&fraction!==1)throw new Error('Leave must be a full day or half day.');
 if(fraction===0.5&&start!==end)throw new Error('Half-day leave must use a single date.');
 if(fraction===0.5&&!rules.half_day_allowed)throw new Error('Half-day leave is not enabled for this leave type.');
 const holidays=new Set(rules.public_holidays??[]);const countWeekends=rules.count_weekends;const countPublicHolidays=rules.count_public_holidays;let days=0;
 for(let cursor=from.getTime();cursor<=to.getTime();cursor+=86400000){const date=new Date(cursor);const weekday=date.getUTCDay();const weekend=weekday===0||weekday===6;const holiday=holidays.has(date.toISOString().slice(0,10));if((countWeekends||!weekend)&&(countPublicHolidays||!holiday))days+=1;}
 return days*fraction;
}

export function leaveBalance(entitlement:number,applications:Array<{requested_days:number;status:string}>,accrualMethod:'annual'|'monthly'|'none'='annual',at=new Date()){
 const used=applications.filter(x=>x.status==='approved').reduce((s,x)=>s+Number(x.requested_days),0);
 const pending=applications.filter(x=>x.status==='pending').reduce((s,x)=>s+Number(x.requested_days),0);
 const accrued=accrualMethod==='monthly'?entitlement*(at.getMonth()+1)/12:accrualMethod==='annual'?entitlement:0;
 return {entitlement,accrued,used,pending,remaining:Math.max(0,accrued-used)};
}
