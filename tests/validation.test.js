import test from 'node:test';
import assert from 'node:assert/strict';
import {
  validateInterestRate,
  validateLoanAmount,
  validateLoanInputs,
  validateTenure,
} from '../src/utils/validation.js';

test('validateLoanAmount accepts valid positive numbers and rejects invalid ones', () => {
  assert.deepEqual(validateLoanAmount('500000'), { value: 500000, error: '' });
  assert.deepEqual(validateLoanAmount(' 25000.50 '), { value: 25000.5, error: '' });

  assert.equal(validateLoanAmount('').error, 'Loan amount is required.');
  assert.equal(validateLoanAmount('   ').error, 'Loan amount is required.');
  assert.equal(validateLoanAmount('0').error, 'Loan amount must be greater than zero.');
  assert.equal(validateLoanAmount('-5000').error, 'Loan amount must be greater than zero.');
  assert.match(validateLoanAmount('abc').error, /valid number/i);
  assert.match(validateLoanAmount('1e5').error, /valid number/i);
  assert.match(validateLoanAmount('50,000').error, /valid number/i);
  assert.match(validateLoanAmount('100$').error, /valid number/i);
  assert.match(validateLoanAmount('10.').error, /valid number/i);
});

test('validateInterestRate accepts 0 and positive percentages and rejects negative or invalid input', () => {
  assert.deepEqual(validateInterestRate('0'), { value: 0, error: '' });
  assert.deepEqual(validateInterestRate('8.5'), { value: 8.5, error: '' });

  assert.equal(validateInterestRate('').error, 'Interest rate is required.');
  assert.equal(validateInterestRate('-2.5').error, 'Interest rate cannot be negative.');
  assert.match(validateInterestRate('8.5%').error, /valid number/i);
  assert.match(validateInterestRate('1e2').error, /valid number/i);
  assert.match(validateInterestRate('+5').error, /valid number/i);
});

test('validateTenure validates whole months and positive years accurately', () => {
  assert.deepEqual(validateTenure('12', 'months'), { value: 12, error: '' });
  assert.deepEqual(validateTenure('5', 'years'), { value: 5, error: '' });
  assert.deepEqual(validateTenure('1.5', 'years'), { value: 1.5, error: '' });

  assert.equal(validateTenure('', 'months').error, 'Loan tenure is required.');
  assert.equal(validateTenure('0', 'years').error, 'Loan tenure must be greater than zero.');
  assert.equal(validateTenure('-3', 'months').error, 'Loan tenure must be greater than zero.');
  assert.equal(
    validateTenure('12.5', 'months').error,
    'Loan tenure in months must be a whole number.'
  );
  assert.equal(validateTenure('0.05', 'years').error, 'Loan tenure must be at least 1 month.');
  assert.match(validateTenure('abc', 'years').error, /valid number/i);
});

test('validateLoanInputs aggregates all field validations cleanly', () => {
  const valid = validateLoanInputs({
    loanAmount: '500000',
    interestRate: '8.5',
    tenure: '5',
    tenureUnit: 'years',
  });
  assert.equal(valid.isValid, true);
  assert.deepEqual(valid.values, {
    principal: 500000,
    annualRate: 8.5,
    tenure: 5,
    tenureUnit: 'years',
  });

  const invalid = validateLoanInputs({
    loanAmount: '',
    interestRate: '-1',
    tenure: '0',
    tenureUnit: 'months',
  });
  assert.equal(invalid.isValid, false);
  assert.equal(invalid.values, null);
  assert.equal(invalid.errors.loanAmount, 'Loan amount is required.');
  assert.equal(invalid.errors.interestRate, 'Interest rate cannot be negative.');
  assert.equal(invalid.errors.tenure, 'Loan tenure must be greater than zero.');
});


test('validation enforces upper bounds and rejects whitespace/unicode edge cases', () => {
  // Leading zeros are parsed accurately
  assert.deepEqual(validateInterestRate('03'), { value: 3, error: '' });
  assert.deepEqual(validateLoanAmount('00500000'), { value: 500000, error: '' });

  // Upper bounds
  assert.deepEqual(validateLoanAmount('1000000000000'), { value: 1e12, error: '' });
  assert.match(validateLoanAmount('1000000000001').error, /must not exceed/i);

  assert.deepEqual(validateInterestRate('1000'), { value: 1000, error: '' });
  assert.match(validateInterestRate('1000.01').error, /1000% or less/i);

  assert.deepEqual(validateTenure('1200', 'months'), { value: 1200, error: '' });
  assert.match(validateTenure('1201', 'months').error, /1,200 months/i);

  assert.deepEqual(validateTenure('100', 'years'), { value: 100, error: '' });
  assert.match(validateTenure('101', 'years').error, /100 years/i);

  // Internal spaces, leading dot, trailing dot, unicode digits/symbols
  assert.match(validateLoanAmount('50 000').error, /valid number/i);
  assert.match(validateLoanAmount('.5').error, /valid number/i);
  assert.match(validateLoanAmount('500.').error, /valid number/i);
  assert.match(validateLoanAmount('₹50000').error, /valid number/i);
  assert.match(validateInterestRate('NaN').error, /valid number/i);
  assert.match(validateInterestRate('Infinity').error, /valid number/i);
});
