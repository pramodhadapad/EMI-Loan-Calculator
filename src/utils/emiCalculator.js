/**
 * Formats a numeric value in Indian Rupee (INR) currency format.
 *
 * @param {number} amount - Monetary value to format.
 * @returns {string} Formatted currency string (e.g., "₹1,00,000.00").
 */
export function formatINR(amount) {
  if (!Number.isFinite(amount)) {
    return '₹0.00';
  }

  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

/**
 * Converts a loan tenure into total monthly installments (N).
 *
 * @param {number} tenure - Numeric tenure value.
 * @param {'months' | 'years'} tenureUnit - Unit for the tenure value.
 * @returns {number} Total number of monthly installments.
 */
export function convertTenureToMonths(tenure, tenureUnit) {
  if (tenureUnit === 'years') {
    return Math.round(tenure * 12);
  }
  return tenure;
}

/**
 * Calculates Monthly EMI, Total Interest Payable, and Total Payment Amount.
 *
 * Uses the standard EMI formula:
 *   EMI = [P * R * (1 + R)^N] / [(1 + R)^N - 1]
 * Where:
 *   P = Principal Loan Amount
 *   R = Monthly Interest Rate (Annual Rate / 12 / 100)
 *   N = Total Number of Monthly Installments
 *
 * @param {object} params
 * @param {number} params.principal - Principal loan amount (> 0).
 * @param {number} params.annualRate - Annual interest rate percentage (>= 0).
 * @param {number} params.tenure - Loan tenure (> 0).
 * @param {'months' | 'years'} params.tenureUnit - Unit of tenure.
 * @returns {{
 *   monthlyEmi: number,
 *   totalInterest: number,
 *   totalPayment: number,
 *   principal: number,
 *   totalMonths: number,
 *   monthlyRate: number
 * }}
 */
export function calculateEmi({ principal, annualRate, tenure, tenureUnit }) {
  const P = Number(principal);
  const rate = Number(annualRate);
  const rawTenure = Number(tenure);
  const N = convertTenureToMonths(rawTenure, tenureUnit);

  if (!Number.isFinite(P) || P <= 0) {
    throw new Error('Loan amount must be greater than zero.');
  }
  if (!Number.isFinite(rate) || rate < 0) {
    throw new Error('Interest rate cannot be negative.');
  }
  if (!Number.isInteger(N) || N <= 0) {
    throw new Error('Loan tenure must be at least 1 month.');
  }

  // Handle 0% interest separately to avoid division by zero in the EMI formula.
  if (rate === 0) {
    const monthlyEmi = P / N;
    return {
      monthlyEmi,
      totalInterest: 0,
      totalPayment: P,
      principal: P,
      totalMonths: N,
      monthlyRate: 0,
    };
  }

  const R = rate / 12 / 100;
  const growthFactor = Math.pow(1 + R, N);

  if (!Number.isFinite(growthFactor) || growthFactor <= 1) {
    throw new Error('Entered interest rate and tenure exceed calculable limits.');
  }

  const monthlyEmi = (P * R * growthFactor) / (growthFactor - 1);

  if (!Number.isFinite(monthlyEmi)) {
    throw new Error('Unable to compute EMI for the entered values.');
  }

  const totalPayment = monthlyEmi * N;
  const totalInterest = Math.max(0, totalPayment - P);

  return {
    monthlyEmi,
    totalInterest,
    totalPayment,
    principal: P,
    totalMonths: N,
    monthlyRate: R,
  };
}

