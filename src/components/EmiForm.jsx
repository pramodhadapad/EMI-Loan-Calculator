import { formatCompactINR } from '../utils/emiCalculator';
import { validateLoanAmount } from '../utils/validation';
import { InputField } from './InputField';

const LOAN_PRESETS = [
  {
    id: 'home',
    label: 'Home Loan',
    loanAmount: '5000000',
    interestRate: '8.5',
    tenure: '20',
    tenureUnit: 'years',
  },
  {
    id: 'car',
    label: 'Car Loan',
    loanAmount: '800000',
    interestRate: '9.2',
    tenure: '5',
    tenureUnit: 'years',
  },
  {
    id: 'personal',
    label: 'Personal Loan',
    loanAmount: '300000',
    interestRate: '12.5',
    tenure: '36',
    tenureUnit: 'months',
  },
];

function clampSliderValue(rawValue, min, max, fallback) {
  const num = Number(rawValue);
  if (!Number.isFinite(num) || rawValue.trim() === '') return fallback;
  return Math.min(max, Math.max(min, num));
}

export function EmiForm({
  inputs,
  errors,
  calculationError,
  onInputChange,
  onBlur,
  onTenureUnitChange,
  onApplyPreset,
  onSubmit,
  onReset,
}) {
  const tenureErrorId = 'tenure-error';
  const parsedAmount = validateLoanAmount(inputs.loanAmount);
  const amountHelper = parsedAmount.value ? `Equals ${formatCompactINR(parsedAmount.value)}` : '';

  const isYears = inputs.tenureUnit === 'years';
  const tenureSliderMax = isYears ? 30 : 360;
  const tenureSliderValue = clampSliderValue(inputs.tenure, 1, tenureSliderMax, 1);

  return (
    <section className="panel" aria-labelledby="loan-inputs-heading">
      <div className="panel-header">
        <h2 id="loan-inputs-heading" className="panel-title">
          Loan Details
        </h2>
        <span className="panel-tag">Inputs</span>
      </div>

      <div className="presets-bar" role="group" aria-label="Quick loan presets">
        <span className="presets-label">Presets:</span>
        <div className="presets-list">
          {LOAN_PRESETS.map((preset) => {
            const isActive =
              inputs.loanAmount === preset.loanAmount &&
              inputs.interestRate === preset.interestRate &&
              inputs.tenure === preset.tenure &&
              inputs.tenureUnit === preset.tenureUnit;

            return (
              <button
                key={preset.id}
                type="button"
                className={`preset-chip${isActive ? ' preset-chip--active' : ''}`}
                onClick={() => onApplyPreset(preset)}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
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
          helperText={amountHelper}
          slider={{
            min: 10000,
            max: 10000000,
            step: 10000,
            value: clampSliderValue(inputs.loanAmount, 10000, 10000000, 500000),
            minLabel: '₹10K',
            maxLabel: '₹1 Cr',
          }}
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
          slider={{
            min: 0,
            max: 30,
            step: 0.1,
            value: clampSliderValue(inputs.interestRate, 0, 30, 8.5),
            minLabel: '0%',
            maxLabel: '30%',
          }}
        />

        <div className="field-group">
          <div className="field-label-row">
            <label className="field-label" htmlFor="tenure">
              Loan Tenure
            </label>
            <span className="field-hint">
              {isYears ? 'Duration in years' : 'Whole months'}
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
                placeholder={isYears ? 'e.g. 5' : 'e.g. 60'}
                aria-invalid={Boolean(errors.tenure)}
                aria-describedby={errors.tenure ? tenureErrorId : undefined}
              />
            </div>

            <div className="unit-toggle" role="group" aria-label="Tenure unit">
              <button
                type="button"
                className={`unit-btn${isYears ? ' unit-btn--active' : ''}`}
                aria-pressed={isYears}
                onClick={() => onTenureUnitChange('years')}
              >
                Years
              </button>
              <button
                type="button"
                className={`unit-btn${!isYears ? ' unit-btn--active' : ''}`}
                aria-pressed={!isYears}
                onClick={() => onTenureUnitChange('months')}
              >
                Months
              </button>
            </div>
          </div>

          <div className="slider-wrap">
            <input
              type="range"
              className="range-slider"
              min={1}
              max={tenureSliderMax}
              step={1}
              value={tenureSliderValue}
              onChange={(e) => onInputChange('tenure', e.target.value)}
              aria-label="Loan tenure slider"
            />
            <div className="slider-bounds">
              <span>{isYears ? '1 Yr' : '1 Mo'}</span>
              <span>{isYears ? '30 Yrs' : '360 Mos'}</span>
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
