const STRICT_NUMBER_PATTERN = /^-?\d+(\.\d+)?$/;

/**
 * Parses and validates a single numeric text input field.
 *
 * @param {string} rawValue - Raw string from the input field.
 * @param {string} fieldLabel - Human-readable field label for error messages.
 * @returns {{ value: number | null, error: string }}
 */
function parseStrictNumber(rawValue, fieldLabel) {
  const trimmed = typeof rawValue === 'string' ? rawValue.trim() : String(rawValue ?? '').trim();

  if (trimmed === '') {
    return { value: null, error: `${fieldLabel} is required.` };
  }

  if (!STRICT_NUMBER_PATTERN.test(trimmed)) {
    return {
      value: null,
      error: `Enter a valid number for ${fieldLabel.toLowerCase()} (digits and decimal point only).`,
    };
  }

  const numericValue = Number(trimmed);

  if (!Number.isFinite(numericValue)) {
    return {
      value: null,
      error: `${fieldLabel} value is too large.`,
    };
  }

  return { value: numericValue, error: '' };
}

/**
 * Validates the Loan Amount input.
 *
 * @param {string} rawValue
 * @returns {{ value: number | null, error: string }}
 */
export function validateLoanAmount(rawValue) {
  const parsed = parseStrictNumber(rawValue, 'Loan amount');
  if (parsed.error) return parsed;

  if (parsed.value <= 0) {
    return { value: null, error: 'Loan amount must be greater than zero.' };
  }

  if (parsed.value > 1e12) {
    return { value: null, error: 'Loan amount must not exceed ₹1,00,000 crore.' };
  }

  return parsed;
}

/**
 * Validates the Annual Interest Rate input.
 *
 * @param {string} rawValue
 * @returns {{ value: number | null, error: string }}
 */
export function validateInterestRate(rawValue) {
  const parsed = parseStrictNumber(rawValue, 'Interest rate');
  if (parsed.error) return parsed;

  if (parsed.value < 0) {
    return { value: null, error: 'Interest rate cannot be negative.' };
  }

  if (parsed.value > 1000) {
    return { value: null, error: 'Interest rate must be 1000% or less.' };
  }

  return parsed;
}

/**
 * Validates the Loan Tenure input based on the selected unit.
 *
 * @param {string} rawValue
 * @param {'months' | 'years'} tenureUnit
 * @returns {{ value: number | null, error: string }}
 */
export function validateTenure(rawValue, tenureUnit) {
  const parsed = parseStrictNumber(rawValue, 'Loan tenure');
  if (parsed.error) return parsed;

  if (parsed.value <= 0) {
    return { value: null, error: 'Loan tenure must be greater than zero.' };
  }

  if (tenureUnit === 'months') {
    if (!Number.isInteger(parsed.value)) {
      return { value: null, error: 'Loan tenure in months must be a whole number.' };
    }
    if (parsed.value > 1200) {
      return { value: null, error: 'Loan tenure cannot exceed 1,200 months (100 years).' };
    }
  } else {
    const totalMonths = parsed.value * 12;
    if (totalMonths < 1) {
      return { value: null, error: 'Loan tenure must be at least 1 month.' };
    }
    if (totalMonths > 1200) {
      return { value: null, error: 'Loan tenure cannot exceed 100 years (1,200 months).' };
    }
  }

  return parsed;
}

/**
 * Validates all loan calculator inputs at once.
 *
 * @param {object} inputs
 * @param {string} inputs.loanAmount
 * @param {string} inputs.interestRate
 * @param {string} inputs.tenure
 * @param {'months' | 'years'} inputs.tenureUnit
 * @returns {{
 *   isValid: boolean,
 *   errors: { loanAmount: string, interestRate: string, tenure: string },
 *   values: { principal: number, annualRate: number, tenure: number, tenureUnit: 'months' | 'years' } | null
 * }}
 */
export function validateLoanInputs({ loanAmount, interestRate, tenure, tenureUnit }) {
  const amountResult = validateLoanAmount(loanAmount);
  const rateResult = validateInterestRate(interestRate);
  const tenureResult = validateTenure(tenure, tenureUnit);

  const errors = {
    loanAmount: amountResult.error,
    interestRate: rateResult.error,
    tenure: tenureResult.error,
  };

  const isValid = !errors.loanAmount && !errors.interestRate && !errors.tenure;

  if (!isValid) {
    return { isValid: false, errors, values: null };
  }

  return {
    isValid: true,
    errors,
    values: {
      principal: amountResult.value,
      annualRate: rateResult.value,
      tenure: tenureResult.value,
      tenureUnit,
    },
  };
}

