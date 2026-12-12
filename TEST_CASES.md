# QA Test Plan & Test Cases — Loan EMI Calculator

This document outlines the functional, mathematical, validation, boundary, UI/UX, and accessibility test cases executed for the **Loan EMI Calculator** web application.

## 1. Automated Test Coverage

Automated unit tests are implemented using Node's built-in test runner (`node --test`) and can be run via:

```bash
npm test
```

- `tests/emiCalculator.test.js`: EMI calculation accuracy, `0%` interest handling, tenure unit conversion, overflow protection, Indian Rupee (`₹`) formatting, compact Indian unit formatting, and yearly amortization schedule reconciliation.
- `tests/validation.test.js`: Mandatory field checks, negative/zero rejection, strict character validation, tenure unit validation, and upper/lower boundary enforcement.

---

## 2. Functional & Calculation Test Cases

| Test ID | Scenario | Test Data | Expected Result | Status |
| --- | --- | --- | --- | --- |
| **TC-01** | Standard EMI calculation (Tenure in Years) | Principal: `500000`, Rate: `8.5`, Tenure: `5` Years | Monthly EMI: `₹10,258.27`, Total Interest: `₹1,15,495.94`, Total Payment: `₹6,15,495.94` (60 installments) | Pass |
| **TC-02** | Standard EMI calculation (Tenure in Months) | Principal: `100000`, Rate: `12`, Tenure: `12` Months | Monthly EMI: `₹8,884.88`, Total Interest: `₹6,618.55`, Total Payment: `₹1,06,618.55` | Pass |
| **TC-03** | Zero percent (`0%`) interest loan | Principal: `120000`, Rate: `0`, Tenure: `1` Year | No division-by-zero error; Monthly EMI: `₹10,000.00`, Total Interest: `₹0.00`, Total Payment: `₹1,20,000.00` | Pass |
| **TC-04** | Minimum 1-month tenure | Principal: `10000`, Rate: `12`, Tenure: `1` Month | Monthly EMI: `₹10,100.00`, Total Interest: `₹100.00`, Total Payment: `₹10,100.00` | Pass |
| **TC-05** | Fractional years conversion | Principal: `500000`, Rate: `8.5`, Tenure: `1.5` Years | Converts to 18 monthly installments; yearly amortization schedule closes at `₹0.00` in Year 2 | Pass |
| **TC-06** | Reset button behavior | Any populated inputs and calculated results | Clears all input fields, resets tenure unit to `Years`, clears validation errors, and returns summary to empty state | Pass |

---

## 3. Input Validation & Negative Test Cases

| Test ID | Scenario | Input Value | Expected Validation Message | Status |
| --- | --- | --- | --- | --- |
| **TC-07** | Empty Loan Amount on submit | `""` or `"   "` | `"Loan amount is required."` | Pass |
| **TC-08** | Empty Interest Rate on submit | `""` or `"   "` | `"Interest rate is required."` | Pass |
| **TC-09** | Empty Tenure on submit | `""` or `"   "` | `"Loan tenure is required."` | Pass |
| **TC-10** | Zero Loan Amount | `"0"` | `"Loan amount must be greater than zero."` | Pass |
| **TC-11** | Negative Loan Amount | `"-5000"` | `"Loan amount must be greater than zero."` | Pass |
| **TC-12** | Negative Interest Rate | `"-2.5"` | `"Interest rate cannot be negative."` | Pass |
| **TC-13** | Zero or Negative Tenure | `"0"` / `"-3"` | `"Loan tenure must be greater than zero."` | Pass |
| **TC-14** | Fractional value in Months mode | `"12.5"` (`Months`) | `"Loan tenure in months must be a whole number."` | Pass |
| **TC-15** | Non-numeric characters | `"abc"`, `"100$"`, `"₹50000"`, `"8.5%"` | `"Enter a valid number for ... (digits and decimal point only)."` | Pass |
| **TC-16** | Scientific notation / symbols | `"1e5"`, `"+5"`, `"50,000"`, `"50 000"` | Rejected with valid-number error message | Pass |
| **TC-17** | Malformed decimals | `"10."`, `".5"`, `"12..5"` | Rejected with valid-number error message | Pass |
| **TC-18** | Keywords (`NaN`, `Infinity`) | `"NaN"`, `"Infinity"` | Rejected with valid-number error message | Pass |

---

## 4. Boundary Value Analysis (BVA)

| Test ID | Field | Boundary Tested | Expected Behavior | Status |
| --- | --- | --- | --- | --- |
| **TC-19** | Loan Amount (Upper) | `1000000000000` (`₹1,00,000 Cr`) vs. `1000000000001` | `1e12` accepted; `1e12 + 1` rejected (`"Loan amount must not exceed ₹1,00,000 crore."`) | Pass |
| **TC-20** | Interest Rate (Lower/Upper) | `0`, `1000`, `1000.01` | `0` and `1000` accepted; `1000.01` rejected (`"Interest rate must be 1000% or less."`) | Pass |
| **TC-21** | Tenure in Months (Upper) | `1200` vs. `1201` | `1200` accepted; `1201` rejected (`"Loan tenure cannot exceed 1,200 months (100 years)."`) | Pass |
| **TC-22** | Tenure in Years (Lower/Upper) | `0.05`, `100`, `101` | `0.05` rejected (`< 1` month); `100` accepted; `101` rejected | Pass |
| **TC-23** | Leading zeros | `"03"`, `"00500000"` | Parsed cleanly as `3` and `500000` | Pass |
| **TC-24** | Math overflow protection | `principal: 100000, annualRate: 1000, tenure: 1200` | Throws controlled error instead of displaying `NaN` or `Infinity` | Pass |

---

## 5. UI/UX, Responsiveness & Accessibility Checks

| Test ID | Area | Verification | Expected Behavior | Status |
| --- | --- | --- | --- | --- |
| **TC-25** | Stale result prevention | Calculate EMI, then edit any input field | Previous results clear immediately so stale numbers are never shown for modified inputs | Pass |
| **TC-26** | Tenure unit switch re-validation | Enter `"12.5"` in Years, switch to Months | Immediately flags `"Loan tenure in months must be a whole number."` | Pass |
| **TC-27** | Indian Rupee formatting | Calculate with `>= 100000` | Uses `en-IN` grouping (`₹1,00,000.00`, `₹5,08,162.19`) and live unit helper (`₹5.00 Lakhs`) | Pass |
| **TC-28** | Responsive layout | Desktop (`>= 881px`), Tablet (`<= 880px`), Mobile (`<= 520px`) | Transitions cleanly from 2-column dashboard to single-column stacked layout with full-width controls | Pass |
| **TC-29** | Accessibility & Keyboard | Tab navigation, Enter submit, `aria-invalid`, `role="alert"`, `aria-live="polite"` | Keyboard-operable form, screen-reader error announcements, and accessible theme/unit toggles | Pass |
