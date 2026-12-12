import { formatINR } from '../utils/emiCalculator';

export function EmiResults({ result }) {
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
            Enter your loan amount, interest rate, and tenure, then click{' '}
            <strong>Calculate EMI</strong> to view your repayment breakdown.
          </p>
        </div>
      </section>
    );
  }

  const principalRatio =
    result.totalPayment > 0 ? (result.principal / result.totalPayment) * 100 : 100;
  const interestRatio = Math.max(0, 100 - principalRatio);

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
        <span className="panel-tag">Results</span>
      </div>

      <div className="results-content">
        <div className="emi-hero-card">
          <span className="emi-hero-label">Monthly EMI</span>
          <strong className="emi-hero-value" data-testid="monthly-emi">
            {formatINR(result.monthlyEmi)}
          </strong>
          <span className="emi-hero-meta">
            For {result.totalMonths} monthly {result.totalMonths === 1 ? 'installment' : 'installments'}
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
            <span>Principal vs. Interest Split</span>
            <span>{principalRatio.toFixed(1)}% / {interestRatio.toFixed(1)}%</span>
          </div>

          <div className="breakdown-bar" aria-hidden="true">
            <div
              className="breakdown-bar-principal"
              style={{ width: `${principalRatio}%` }}
            />
          </div>

          <div className="breakdown-legend">
            <span className="legend-item">
              <span className="legend-dot legend-dot--principal" aria-hidden="true" />
              Principal: {formatINR(result.principal)}
            </span>
            <span className="legend-item">
              <span className="legend-dot legend-dot--interest" aria-hidden="true" />
              Interest: {formatINR(result.totalInterest)}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

