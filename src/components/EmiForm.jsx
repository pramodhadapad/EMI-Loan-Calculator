import { InputField } from './InputField';

export function EmiForm({
  inputs,
  errors,
  calculationError,
  onInputChange,
  onBlur,
  onTenureUnitChange,
  onSubmit,
  onReset,
}) {
  const tenureErrorId = 'tenure-error';

  return (
    <section className="panel" aria-labelledby="loan-inputs-heading">
      <div className="panel-header">
        <h2 id="loan-inputs-heading" className="panel-title">
          Loan Details
        </h2>
        <span className="panel-tag">Inputs</span>
      </div>

      <form className="emi-form" onSubmit={onSubmit} noValidate>
        <InputField
          id="loanAmount"
          label="Loan Amount"
          hint="Principal in ₹"
          value={inputs.loanAmount}
          onChange={(val) => onInputChange('loanAmount', val)}
          onBlur={() => onBlur('loanAmount')}
          placeholder="e.g. 500000"
          prefix="₹"
          error={errors.loanAmount}
        />

        <InputField
          id="interestRate"
          label="Annual Interest Rate"
          hint="0% or higher"
          value={inputs.interestRate}
          onChange={(val) => onInputChange('interestRate', val)}
          onBlur={() => onBlur('interestRate')}
          placeholder="e.g. 8.5"
          suffix="%"
          error={errors.interestRate}
        />

        <div className="field-group">
          <div className="field-label-row">
            <label className="field-label" htmlFor="tenure">
              Loan Tenure
            </label>
            <span className="field-hint">
              {inputs.tenureUnit === 'years' ? 'Duration in years' : 'Whole months'}
            </span>
          </div>

          <div className="tenure-row">
            <div className={`input-control${errors.tenure ? ' input-control--error' : ''}`}>
              <input
                id="tenure"
                name="tenure"
                type="text"
                inputMode="decimal"
                autoComplete="off"
                className="input-element"
                value={inputs.tenure}
                onChange={(e) => onInputChange('tenure', e.target.value)}
                onBlur={() => onBlur('tenure')}
                placeholder={inputs.tenureUnit === 'years' ? 'e.g. 5' : 'e.g. 60'}
                aria-invalid={Boolean(errors.tenure)}
                aria-describedby={errors.tenure ? tenureErrorId : undefined}
              />
            </div>

            <div className="unit-toggle" role="group" aria-label="Tenure unit">
              <button
                type="button"
                className={`unit-btn${inputs.tenureUnit === 'years' ? ' unit-btn--active' : ''}`}
                aria-pressed={inputs.tenureUnit === 'years'}
                onClick={() => onTenureUnitChange('years')}
              >
                Years
              </button>
              <button
                type="button"
                className={`unit-btn${inputs.tenureUnit === 'months' ? ' unit-btn--active' : ''}`}
                aria-pressed={inputs.tenureUnit === 'months'}
                onClick={() => onTenureUnitChange('months')}
              >
                Months
              </button>
            </div>
          </div>

          {errors.tenure && (
            <p id={tenureErrorId} className="field-error" role="alert">
              {errors.tenure}
            </p>
          )}
        </div>

        {calculationError && (
          <div className="form-alert" role="alert">
            {calculationError}
          </div>
        )}

        <div className="form-actions">
          <button type="submit" className="btn btn-primary">
            Calculate EMI
          </button>
          <button type="button" className="btn btn-secondary" onClick={onReset}>
            Reset
          </button>
        </div>
      </form>
    </section>
  );
}

