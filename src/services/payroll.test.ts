import { describe, expect, it } from 'vitest';
import { calculateSalary, salaryBalance } from './payroll';

describe('salary calculations', () => {
  it('calculates monthly salary with allowances, overtime, and unpaid leave', () => {
    expect(calculateSalary({
      method: 'monthly', baseAmount: 100000, standardMonthlyMinutes: 9600,
      allowanceAmounts: [5000, 2500], fixedDeductions: [3000], workingDaysPerMonth: 20,
      unpaidLeaveDays: 1, overtimeMinutes: 120, overtimeMultiplier: 1.5,
    })).toEqual({ basic: 100000, allowances: 7500, overtime: 1875, gross: 109375, deductions: 8000, unpaidLeaveDeduction: 5000, net: 101375 });
  });

  it('calculates hourly pay from actual tracked attendance-policy minutes', () => {
    expect(calculateSalary({ method: 'hourly', baseAmount: 1200, workedMinutes: 125, allowanceAmounts: [350] }))
      .toEqual({ basic: 2500, allowances: 350, overtime: 0, gross: 2850, deductions: 0, unpaidLeaveDeduction: 0, net: 2850 });
  });

  it('counts only confirmed salary payments toward the outstanding balance', () => {
    expect(salaryBalance(100000, [
      { amount: 30000, status: 'confirmed' },
      { amount: 10000, status: 'pending_verification' },
      { amount: 5000, status: 'rejected' },
    ])).toEqual({ confirmedReceived: 30000, outstanding: 70000, overpaid: 0 });
  });

  it('reports confirmed overpayment without negative outstanding salary', () => {
    expect(salaryBalance(100000, [{ amount: 105000, status: 'confirmed' }]))
      .toEqual({ confirmedReceived: 105000, outstanding: 0, overpaid: 5000 });
  });
});
