# Loan EMI Calculator

A clean, responsive Loan EMI (Equated Monthly Installment) Calculator built with React, JavaScript, and Vite. Designed with a modern financial dashboard layout and Indian Rupee (`₹`) currency formatting.

## Project Overview

This application enables borrowers and planners to estimate their monthly loan repayment obligations before taking out a loan. By entering the **Principal Loan Amount (₹)**, **Annual Interest Rate (%)**, and **Loan Tenure (in Months or Years)**, users can immediately view their Monthly EMI, Total Interest Payable, and Total Payment Amount.

## Features

- **Flexible Tenure Input**: Switch seamlessly between **Years** and **Months**.
- **Accurate EMI Computation**: Handles standard interest-bearing loans as well as **0% interest** loans without division-by-zero errors.
- **Strict Input Validation**:
  - Enforces mandatory fields.
  - Rejects negative numbers, zero loan amount/tenure, non-numeric characters, scientific notation (`e`), and fractional month counts.
  - Displays clear, accessible inline validation messages.
- **Indian Rupee (`₹`) Formatting**: Formats all monetary values using the `en-IN` numbering system (lakhs and crores).
- **Dashboard Summary & Reset**: Clearly separates inputs from calculated results, includes a visual Principal vs. Interest split bar, and provides a one-click **Reset** action.
- **Responsive Design**: Adapts cleanly across desktop, tablet, and mobile viewports.

## Technologies Used

- **Frontend**: React 19 (Functional Components & Hooks)
- **Language**: JavaScript (ES Modules / JSX)
- **Styling**: CSS3 (Custom Properties, Grid & Flexbox)
- **Build Tool**: Vite 6
- **Testing**: Node.js built-in test runner (`node:test`)
- **Version Control**: Git & GitHub

## EMI Formula

The calculator uses the standard reducing-balance EMI formula:

```text
EMI = [P × R × (1 + R)^N] / [(1 + R)^N − 1]
```

Where:
- **P** = Principal Loan Amount (`₹`)
- **R** = Monthly Interest Rate (`Annual Rate / 12 / 100`)
- **N** = Total Number of Monthly Installments (`Years × 12` or `Months`)

For **0% annual interest** (`R = 0`):

```text
EMI = P / N
```

## Installation Instructions

1. **Clone the repository**

   ```bash
   git clone https://github.com/pramodhadapad/EMI-Loan-Calculator.git
   cd EMI-Loan-Calculator
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

## How to Run Locally

- **Start the development server**

  ```bash
  npm run dev
  ```

  Open the local URL printed in your terminal (typically `http://localhost:5173`).

- **Run unit tests**

  ```bash
  npm test
  ```

- **Create a production build**

  ```bash
  npm run build
  ```

- **Preview the production build locally**

  ```bash
  npm run preview
  ```

## Screenshots

> Add screenshots of your running application here before publishing to GitHub (e.g., store them in `docs/screenshots/`).

| Desktop View | Mobile View |
| --- | --- |
| ![Desktop Screenshot](docs/screenshots/desktop-view.png) | ![Mobile Screenshot](docs/screenshots/mobile-view.png) |

