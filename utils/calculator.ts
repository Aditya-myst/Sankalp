/**
 * Financial formulas for Sankalp Goal Planning
 */

export interface GoalAllocation {
  MF: number; // Mutual Funds (%)
  Gold: number; // Gold (%)
  FD: number; // Fixed Deposit (%)
}

/**
 * PMT formula to calculate monthly saving needed
 * Rate: annual interest rate (decimal)
 * Nper: number of years
 * Pv: present value (current savings)
 * Fv: future value (goal amount)
 */
export function calculateMonthlySaving(goalAmount: number, currentSavings: number, years: number, annualRate: number = 0.12): number {
  const r = annualRate / 12;
  const n = years * 12;
  const fv = goalAmount;
  const pv = currentSavings;

  if (r === 0) return (fv - pv) / n;

  // Fv = Pv*(1+r)^n + PMT * (((1+r)^n - 1) / r)
  // PMT = (Fv - Pv*(1+r)^n) * (r / ((1+r)^n - 1))
  const pmt = (fv - pv * Math.pow(1 + r, n)) * (r / (Math.pow(1 + r, n) - 1));
  return Math.max(0, Math.round(pmt));
}

/**
 * Determine asset allocation based on time horizon
 */
export function getAllocation(years: number): GoalAllocation {
  if (years <= 2) {
    return { MF: 10, Gold: 20, FD: 70 };
  } else if (years <= 5) {
    return { MF: 50, Gold: 20, FD: 30 };
  } else {
    return { MF: 70, Gold: 20, FD: 10 };
  }
}

/**
 * Format currency in Indian style (Lakhs/Crores)
 */
export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}
