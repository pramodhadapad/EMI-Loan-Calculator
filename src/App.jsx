import { useEffect, useState } from 'react';
import { Header } from './components/Header';
import { EmiForm } from './components/EmiForm';
import { EmiResults } from './components/EmiResults';
import { calculateEmi, generateAmortizationSchedule } from './utils/emiCalculator';
import {
  validateInterestRate,
  validateLoanAmount,
  validateLoanInputs,
  validateTenure,
} from './utils/validation';
import './App.css';

const INITIAL_INPUTS = {
  loanAmount: '',
  interestRate: '',
  tenure: '',
  tenureUnit: 'years',
};

const INITIAL_ERRORS = {
  loanAmount: '',
  interestRate: '',
  tenure: '',
};

const INITIAL_TOUCHED = {
  loanAmount: false,
  interestRate: false,
  tenure: false,
};

function getInitialTheme() {
  try {
    const saved = localStorage.getItem('emi-calculator-theme');
    if (saved === 'dark' || saved === 'light') return saved;
  } catch {
    // Ignore storage access errors
  }
  return 'light';
}

function validateSingleField(field, value, tenureUnit) {
  if (field === 'loanAmount') return validateLoanAmount(value).error;
  if (field === 'interestRate') return validateInterestRate(value).error;
  if (field === 'tenure') return validateTenure(value, tenureUnit).error;
  return '';
}

export default function App() {
  const [theme, setTheme] = useState(getInitialTheme);
  const [inputs, setInputs] = useState(INITIAL_INPUTS);
  const [errors, setErrors] = useState(INITIAL_ERRORS);
  const [touched, setTouched] = useState(INITIAL_TOUCHED);
  const [result, setResult] = useState(null);
  const [schedule, setSchedule] = useState([]);
  const [appliedRate, setAppliedRate] = useState('');
  const [calculationError, setCalculationError] = useState('');

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem('emi-calculator-theme', theme);
    } catch {
      // Ignore storage access errors
    }
  }, [theme]);

  const clearCalculatedOutput = () => {
    setResult(null);
    setSchedule([]);
    setAppliedRate('');
    setCalculationError('');
  };

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  const handleInputChange = (field, value) => {
    setInputs((prev) => ({ ...prev, [field]: value }));
    clearCalculatedOutput();

    setErrors((prev) => {
      if (value.trim() !== '' || touched[field]) {
        return {
          ...prev,
          [field]: validateSingleField(field, value, inputs.tenureUnit),
        };
      }
      return { ...prev, [field]: '' };
    });
  };

  const handleBlur = (field) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    setErrors((prev) => ({
      ...prev,
      [field]: validateSingleField(field, inputs[field], inputs.tenureUnit),
    }));
  };

  const handleTenureUnitChange = (unit) => {
    if (unit === inputs.tenureUnit) return;

    setInputs((prev) => ({ ...prev, tenureUnit: unit }));
    clearCalculatedOutput();

    if (inputs.tenure.trim() !== '' || touched.tenure) {
      setErrors((prev) => ({
        ...prev,
        tenure: validateTenure(inputs.tenure, unit).error,
      }));
    }
  };

  const handleApplyPreset = (preset) => {
    setInputs({
      loanAmount: preset.loanAmount,
      interestRate: preset.interestRate,
      tenure: preset.tenure,
      tenureUnit: preset.tenureUnit,
    });
    setErrors(INITIAL_ERRORS);
    setTouched(INITIAL_TOUCHED);
    clearCalculatedOutput();
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    setTouched({
      loanAmount: true,
      interestRate: true,
      tenure: true,
    });

    const validation = validateLoanInputs(inputs);
    setErrors(validation.errors);

    if (!validation.isValid) {
      clearCalculatedOutput();
      return;
    }

    try {
      const computed = calculateEmi(validation.values);
      const yearlySchedule = generateAmortizationSchedule(validation.values);
      setResult(computed);
      setSchedule(yearlySchedule);
      setAppliedRate(String(validation.values.annualRate));
      setCalculationError('');
    } catch (err) {
      clearCalculatedOutput();
      setCalculationError(err.message || 'Unable to calculate EMI for the entered values.');
    }
  };

  const handleReset = () => {
    setInputs(INITIAL_INPUTS);
    setErrors(INITIAL_ERRORS);
    setTouched(INITIAL_TOUCHED);
    clearCalculatedOutput();
  };

  return (
    <main className="app-shell">
      <div className="app-container">
        <Header theme={theme} onToggleTheme={handleToggleTheme} />
        <div className="dashboard-grid">
          <EmiForm
            inputs={inputs}
            errors={errors}
            calculationError={calculationError}
            onInputChange={handleInputChange}
            onBlur={handleBlur}
            onTenureUnitChange={handleTenureUnitChange}
            onApplyPreset={handleApplyPreset}
            onSubmit={handleSubmit}
            onReset={handleReset}
          />
          <EmiResults result={result} schedule={schedule} annualRate={appliedRate} />
        </div>
      </div>
    </main>
  );
}
