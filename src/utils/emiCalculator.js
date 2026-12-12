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
 * Formats an amount into readable Indian units (Lakhs / Crores) for live previews.
 *
 * @param {number} amount - Positive monetary value.
 * @returns {string} Human-readable Indian unit string.
 */
export function formatCompactINR(amount) {
  if (!Number.isFinite(amount) || amount <= 0) {
    return '';
  }

  if (amount >= 10_000_000) {
    const crores = amount / 10_000_000;
    const label = Number(crores.toFixed(2)) === 1 ? 'Crore' : 'Crores';
    return `₹${crores.toFixed(2)} ${label}`;
  }

  if (amount >= 100_000) {
    const lakhs = amount / 100_000;
    const label = Number(lakhs.toFixed(2)) === 1 ? 'Lakh' : 'Lakhs';
    return `₹${lakhs.toFixed(2)} ${label}`;
  }

  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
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


/**
 * Generates a year-by-year loan amortization schedule.
 *
 * @param {object} params
 * @param {number} params.principal - Principal loan amount (> 0).
 * @param {number} params.annualRate - Annual interest rate percentage (>= 0).
 * @param {number} params.tenure - Loan tenure (> 0).
 * @param {'months' | 'years'} params.tenureUnit - Unit of tenure.
 * @returns {Array<{
 *   year: number,
 *   monthsInYear: number,
 *   principalPaid: number,
 *   interestPaid: number,
 *   totalPaid: number,
 *   closingBalance: number
 * }>}
 */
export function generateAmortizationSchedule({ principal, annualRate, tenure, tenureUnit }) {
  const summary = calculateEmi({ principal, annualRate, tenure, tenureUnit });
  const { monthlyEmi, totalMonths, monthlyRate } = summary;

  let remainingBalance = summary.principal;
  const schedule = [];

  for (let month = 1; month <= totalMonths; month += 1) {
    const yearIndex = Math.ceil(month / 12) - 1;
    if (!schedule[yearIndex]) {
      schedule[yearIndex] = {
        year: yearIndex + 1,
        monthsInYear: 0,
        principalPaid: 0,
        interestPaid: 0,
        totalPaid: 0,
        closingBalance: remainingBalance,
      };
    }

    const interestForMonth = monthlyRate === 0 ? 0 : remainingBalance * monthlyRate;
    const principalForMonth =
      month === totalMonths ? remainingBalance : Math.min(remainingBalance, monthlyEmi - interestForMonth);

    remainingBalance = Math.max(0, remainingBalance - principalForMonth);

    const row = schedule[yearIndex];
    row.monthsInYear += 1;
    row.principalPaid += principalForMonth;
    row.interestPaid += interestForMonth;
    row.totalPaid += principalForMonth + interestForMonth;
    row.closingBalance = remainingBalance;
  }

  return schedule;
}
