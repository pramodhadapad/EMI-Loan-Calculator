import { useEffect, useState } from 'react';
import { formatINR } from '../utils/emiCalculator';

const DONUT_RADIUS = 46;
const DONUT_CIRCUMFERENCE = 2 * Math.PI * DONUT_RADIUS;

export function EmiResults({ result, schedule, annualRate }) {
  const [showSchedule, setShowSchedule] = useState(false);
  const [copyStatus, setCopyStatus] = useState('idle');

  useEffect(() => {
    setShowSchedule(false);
    setCopyStatus('idle');
  }, [result]);

  if (!result) {
    return (
      <section className="panel results-panel" aria-labelledby="results-heading">
        <div className="panel-header">
          <h2 id="results-heading" className="panel-title">
            Repayment Summary
          </h2>
          <span className="panel-tag">Results</span>
        </div>

        <div className="results-empty">
          <div className="results-empty-icon" aria-hidden="true">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="4" y="2" width="16" height="20" rx="2" />
              <line x1="8" y1="6" x2="16" y2="6" />
              <line x1="8" y1="11" x2="10" y2="11" />
              <line x1="14" y1="11" x2="16" y2="11" />
              <line x1="8" y1="15" x2="10" y2="15" />
              <line x1="14" y1="15" x2="16" y2="15" />
            </svg>
          </div>
          <h3 className="results-empty-title">Ready to Calculate</h3>
          <p className="results-empty-text">
            Choose a preset or enter your loan amount, interest rate, and tenure, then click{' '}
            <strong>Calculate EMI</strong> to view your repayment breakdown.
          </p>
        </div>
      </section>
    );
  }

  const principalRatio =
    result.totalPayment > 0 ? (result.principal / result.totalPayment) * 100 : 100;
  const interestRatio = Math.max(0, 100 - principalRatio);
  const principalStroke = (principalRatio / 100) * DONUT_CIRCUMFERENCE;

  const handleCopySummary = async () => {
    const lines = [
      'Loan EMI Calculation Summary',
      `Loan Amount: ${formatINR(result.principal)}`,
      `Interest Rate: ${annualRate}% p.a.`,
      `Tenure: ${result.totalMonths} months`,
      `Monthly EMI: ${formatINR(result.monthlyEmi)}`,
      `Total Interest Payable: ${formatINR(result.totalInterest)}`,
      `Total Payment Amount: ${formatINR(result.totalPayment)}`,
    ].join('\n');

    try {
      await navigator.clipboard.writeText(lines);
      setCopyStatus('copied');
      setTimeout(() => setCopyStatus('idle'), 2000);
    } catch {
      setCopyStatus('failed');
      setTimeout(() => setCopyStatus('idle'), 2000);
    }
  };

  return (
    <section
      className="panel results-panel"
      aria-labelledby="results-heading"
      aria-live="polite"
    >
      <div className="panel-header">
        <h2 id="results-heading" className="panel-title">
          Repayment Summary
        </h2>

        <div className="panel-header-actions">
          <button
            type="button"
            className="copy-btn"
            onClick={handleCopySummary}
          >
            {copyStatus === 'copied'
              ? 'Copied!'
              : copyStatus === 'failed'
                ? 'Copy failed'
                : 'Copy Summary'}
          </button>
          <span className="panel-tag">Results</span>
        </div>
      </div>

      <div className="results-content">
        <div className="emi-hero-card">
          <span className="emi-hero-label">Monthly EMI</span>
          <strong className="emi-hero-value" data-testid="monthly-emi">
            {formatINR(result.monthlyEmi)}
          </strong>
          <span className="emi-hero-meta">
            For {result.totalMonths} monthly{' '}
            {result.totalMonths === 1 ? 'installment' : 'installments'}
          </span>
        </div>

        <div className="metrics-grid">
          <div className="metric-card">
            <span className="metric-label">Total Interest Payable</span>
            <strong className="metric-value" data-testid="total-interest">
              {formatINR(result.totalInterest)}
            </strong>
          </div>

          <div className="metric-card">
            <span className="metric-label">Total Payment Amount</span>
            <strong className="metric-value" data-testid="total-payment">
              {formatINR(result.totalPayment)}
            </strong>
          </div>
        </div>

        <div className="breakdown-card">
          <div className="breakdown-header">
            <span>Principal vs. Interest Breakdown</span>
            <span>
              {principalRatio.toFixed(1)}% / {interestRatio.toFixed(1)}%
            </span>
          </div>

          <div className="donut-layout">
            <div className="donut-chart-box">
              <svg
                className="donut-svg"
                viewBox="0 0 120 120"
                role="img"
                aria-label={`Principal ${principalRatio.toFixed(1)}%, Interest ${interestRatio.toFixed(1)}%`}
              >
                <circle
                  className="donut-ring-interest"
                  cx="60"
                  cy="60"
                  r={DONUT_RADIUS}
                />
                <circle
                  className="donut-ring-principal"
                  cx="60"
                  cy="60"
                  r={DONUT_RADIUS}
                  strokeDasharray={`${principalStroke} ${DONUT_CIRCUMFERENCE}`}
                />
              </svg>
              <div className="donut-center">
                <span className="donut-center-value">{principalRatio.toFixed(0)}%</span>
                <span className="donut-center-label">Principal</span>
              </div>
            </div>

            <div className="donut-legend">
              <div className="donut-legend-row">
                <span className="legend-item">
                  <span className="legend-dot legend-dot--principal" aria-hidden="true" />
                  Principal Amount
                </span>
                <strong className="legend-amount">{formatINR(result.principal)}</strong>
              </div>

              <div className="donut-legend-row">
                <span className="legend-item">
                  <span className="legend-dot legend-dot--interest" aria-hidden="true" />
                  Total Interest
                </span>
                <strong className="legend-amount">{formatINR(result.totalInterest)}</strong>
              </div>
            </div>
          </div>
        </div>

        {schedule.length > 0 && (
          <div className="schedule-section">
            <button
              type="button"
              className="schedule-toggle-btn"
              onClick={() => setShowSchedule((prev) => !prev)}
              aria-expanded={showSchedule}
            >
              <span>
                {showSchedule ? 'Hide Yearly Amortization Schedule' : 'Show Yearly Amortization Schedule'}
              </span>
              <svg
                className={`schedule-chevron${showSchedule ? ' schedule-chevron--open' : ''}`}
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden="true"
              >
                <polyline points="6 9 12 15 18 9" />
              </svg>
            </button>

            {showSchedule && (
              <div className="schedule-table-wrap">
                <table className="schedule-table">
                  <thead>
                    <tr>
                      <th scope="col">Year</th>
                      <th scope="col">Principal</th>
                      <th scope="col">Interest</th>
                      <th scope="col">Total Paid</th>
                      <th scope="col">Balance</th>
                    </tr>
                  </thead>
                  <tbody>
                    {schedule.map((row) => (
                      <tr key={row.year}>
                        <td>Year {row.year}</td>
                        <td>{formatINR(row.principalPaid)}</td>
                        <td>{formatINR(row.interestPaid)}</td>
                        <td>{formatINR(row.totalPaid)}</td>
                        <td>{formatINR(row.closingBalance)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
