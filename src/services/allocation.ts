export interface AllocationRuleValue {category_id:string;percentage:number}
export function validateAllocationPercentages(rules:AllocationRuleValue[],next:AllocationRuleValue){
 const total=rules.filter(r=>r.category_id!==next.category_id).reduce((sum,r)=>sum+Number(r.percentage),0)+Number(next.percentage);
 if(!Number.isFinite(total)||Number(next.percentage)<0||Number(next.percentage)>100)throw new Error('Allocation percentages must be between 0 and 100.');
 if(total>100.000001)throw new Error('Active allocations cannot exceed 100% of confirmed income.');
 return {allocatedPercent:Math.round(total*1000)/1000,unallocatedPercent:Math.max(0,100-total)};
}
export function allocateIncome(income:number,rules:AllocationRuleValue[]){
 const percentage=rules.reduce((sum,r)=>sum+Number(r.percentage),0);if(percentage>100.000001)throw new Error('Active allocations exceed confirmed income.');
 const cents=(n:number)=>Math.round((n+Number.EPSILON)*100)/100;
 const rows=rules.map(r=>({category_id:r.category_id,percentage:Number(r.percentage),amount:cents(income*Number(r.percentage)/100)}));
 return {rows,allocated:cents(rows.reduce((sum,r)=>sum+r.amount,0)),unallocated:cents(income-rows.reduce((sum,r)=>sum+r.amount,0))};
}
