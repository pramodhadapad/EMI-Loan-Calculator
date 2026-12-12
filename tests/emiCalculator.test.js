import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateEmi,
  convertTenureToMonths,
  formatCompactINR,
  formatINR,
  generateAmortizationSchedule,
} from '../src/utils/emiCalculator.js';

test('convertTenureToMonths converts years and months accurately', () => {
  assert.equal(convertTenureToMonths(5, 'years'), 60);
  assert.equal(convertTenureToMonths(1.5, 'years'), 18);
  assert.equal(convertTenureToMonths(24, 'months'), 24);
});

test('calculateEmi computes standard loan EMI accurately (months)', () => {
  // P = 1,00,000, Annual Rate = 12%, Tenure = 12 months => R = 0.01
  const result = calculateEmi({
    principal: 100000,
    annualRate: 12,
    tenure: 12,
    tenureUnit: 'months',
  });

  assert.equal(result.totalMonths, 12);
  assert.ok(Math.abs(result.monthlyEmi - 8884.8788678) < 1e-5);
  assert.ok(Math.abs(result.totalPayment - result.monthlyEmi * 12) < 1e-6);
  assert.ok(Math.abs(result.totalInterest - (result.totalPayment - 100000)) < 1e-6);
});

test('calculateEmi computes standard loan EMI accurately (years)', () => {
  // P = 5,00,000, Annual Rate = 8.5%, Tenure = 5 years (60 months)
  const result = calculateEmi({
    principal: 500000,
    annualRate: 8.5,
    tenure: 5,
    tenureUnit: 'years',
  });

  assert.equal(result.totalMonths, 60);
  assert.ok(Math.abs(result.monthlyEmi - 10258.2657) < 1e-3);
  assert.ok(Math.abs(result.totalPayment - 615495.94) < 1e-1);
  assert.ok(Math.abs(result.totalInterest - 115495.94) < 1e-1);
});

test('calculateEmi handles 0% interest without division by zero', () => {
  const result = calculateEmi({
    principal: 120000,
    annualRate: 0,
    tenure: 1,
    tenureUnit: 'years',
  });

  assert.equal(result.totalMonths, 12);
  assert.equal(result.monthlyEmi, 10000);
  assert.equal(result.totalInterest, 0);
  assert.equal(result.totalPayment, 120000);
});

test('calculateEmi throws on invalid or overflow inputs', () => {
  assert.throws(() =>
    calculateEmi({ principal: 0, annualRate: 10, tenure: 12, tenureUnit: 'months' })
  );
  assert.throws(() =>
    calculateEmi({ principal: 100000, annualRate: -1, tenure: 12, tenureUnit: 'months' })
  );
  assert.throws(() =>
    calculateEmi({ principal: 100000, annualRate: 10, tenure: 0, tenureUnit: 'months' })
  );
  assert.throws(() =>
    calculateEmi({ principal: 100000, annualRate: 1000, tenure: 1200, tenureUnit: 'months' })
  );
});

test('formatINR formats numbers using Indian Rupee grouping', () => {
  assert.equal(formatINR(100000), '₹1,00,000.00');
  assert.equal(formatINR(8884.88), '₹8,884.88');
  assert.equal(formatINR(0), '₹0.00');
});


test('formatCompactINR formats amounts into readable Indian units', () => {
  assert.equal(formatCompactINR(50000), '₹50,000');
  assert.equal(formatCompactINR(100000), '₹1.00 Lakh');
  assert.equal(formatCompactINR(500000), '₹5.00 Lakhs');
  assert.equal(formatCompactINR(10000000), '₹1.00 Crore');
  assert.equal(formatCompactINR(25000000), '₹2.50 Crores');
  assert.equal(formatCompactINR(0), '');
});

test('generateAmortizationSchedule reconciles principal, interest, and zero closing balance', () => {
  const schedule = generateAmortizationSchedule({
    principal: 500000,
    annualRate: 8.5,
    tenure: 18,
    tenureUnit: 'months',
  });

  assert.equal(schedule.length, 2);
  assert.equal(schedule[0].year, 1);
  assert.equal(schedule[0].monthsInYear, 12);
  assert.equal(schedule[1].year, 2);
  assert.equal(schedule[1].monthsInYear, 6);
  assert.equal(schedule[1].closingBalance, 0);

  const sumPrincipal = schedule.reduce((acc, row) => acc + row.principalPaid, 0);
  assert.ok(Math.abs(sumPrincipal - 500000) < 1e-6);
});

test('generateAmortizationSchedule handles 0% interest cleanly', () => {
  const schedule = generateAmortizationSchedule({
    principal: 120000,
    annualRate: 0,
    tenure: 2,
    tenureUnit: 'years',
  });

  assert.equal(schedule.length, 2);
  assert.equal(schedule[0].interestPaid, 0);
  assert.equal(schedule[0].principalPaid, 60000);
  assert.equal(schedule[1].interestPaid, 0);
  assert.equal(schedule[1].closingBalance, 0);
});

test('calculateEmi handles 1-month minimum tenure accurately', () => {
  const result = calculateEmi({
    principal: 10000,
    annualRate: 12,
    tenure: 1,
    tenureUnit: 'months',
  });

  assert.equal(result.totalMonths, 1);
  assert.ok(Math.abs(result.monthlyEmi - 10100) < 1e-6);
  assert.ok(Math.abs(result.totalInterest - 100) < 1e-6);
  assert.ok(Math.abs(result.totalPayment - 10100) < 1e-6);
});
