export interface SalaryInput {
  method: 'monthly' | 'hourly';
  baseAmount: number;
  workedMinutes?: number;
  standardMonthlyMinutes?: number;
  allowanceAmounts?: number[];
  fixedDeductions?: number[];
  unpaidLeaveDays?: number;
  workingDaysPerMonth?: number;
  overtimeMinutes?: number;
  overtimeMultiplier?: number;
  paidHoursPerMonth?: number;
}

const cents = (amount: number) => Math.round((amount + Number.EPSILON) * 100) / 100;
const sum = (values: number[] = []) => values.reduce((total, value) => total + value, 0);

export function calculateSalary(input: SalaryInput) {
  const hourlyRate = input.method === 'hourly'
    ? input.baseAmount
    : input.standardMonthlyMinutes && input.standardMonthlyMinutes > 0
      ? input.baseAmount / (input.standardMonthlyMinutes / 60)
      : 0;
  const basic = input.method === 'monthly'
    ? input.baseAmount
    : hourlyRate * ((input.workedMinutes ?? 0) / 60);
  const overtime = hourlyRate * ((input.overtimeMinutes ?? 0) / 60) * (input.overtimeMultiplier ?? 1);
  const unpaidLeaveDeduction = input.method === 'monthly' && input.workingDaysPerMonth && input.workingDaysPerMonth > 0
    ? (input.baseAmount / input.workingDaysPerMonth) * (input.unpaidLeaveDays ?? 0)
    : 0;
  const allowances = sum(input.allowanceAmounts);
  const deductions = sum(input.fixedDeductions) + unpaidLeaveDeduction;
  const gross = basic + allowances + overtime;
  return {
    basic: cents(basic), allowances: cents(allowances), overtime: cents(overtime),
    gross: cents(gross), deductions: cents(deductions), unpaidLeaveDeduction: cents(unpaidLeaveDeduction),
    net: cents(Math.max(0, gross - deductions)),
  };
}

export function salaryBalance(netSalary: number, payments: Array<{ amount: number; status: string }>) {
  const confirmed = cents(sum(payments.filter((payment) => payment.status === 'confirmed').map((payment) => payment.amount)));
  return { confirmedReceived: confirmed, outstanding: cents(Math.max(0, netSalary - confirmed)), overpaid: cents(Math.max(0, confirmed - netSalary)) };
}
