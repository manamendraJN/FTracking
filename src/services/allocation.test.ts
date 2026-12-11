import {describe,expect,it} from 'vitest';
import {allocateIncome,validateAllocationPercentages} from './allocation';
describe('financial allocation',()=>{
 it('allows under-allocation and reports what remains unallocated',()=>{expect(validateAllocationPercentages([{category_id:'savings',percentage:30}],{category_id:'needs',percentage:50})).toEqual({allocatedPercent:80,unallocatedPercent:20});});
 it('rejects allocations that exceed confirmed income',()=>expect(()=>validateAllocationPercentages([{category_id:'a',percentage:60}],{category_id:'b',percentage:41})).toThrow(/exceed/));
 it('allocates currency to cents and preserves remainder',()=>expect(allocateIncome(1000,[{category_id:'a',percentage:33.333},{category_id:'b',percentage:33.333}])).toEqual({rows:[{category_id:'a',percentage:33.333,amount:333.33},{category_id:'b',percentage:33.333,amount:333.33}],allocated:666.66,unallocated:333.34}));
});
