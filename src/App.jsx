import { useState } from 'react';
import { Header } from './components/Header';
import { EmiForm } from './components/EmiForm';
import { EmiResults } from './components/EmiResults';
import { calculateEmi } from './utils/emiCalculator';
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

function validateSingleField(field, value, tenureUnit) {
  if (field === 'loanAmount') return validateLoanAmount(value).error;
  if (field === 'interestRate') return validateInterestRate(value).error;
  if (field === 'tenure') return validateTenure(value, tenureUnit).error;
  return '';
}

export default function App() {
  const [inputs, setInputs] = useState(INITIAL_INPUTS);
  const [errors, setErrors] = useState(INITIAL_ERRORS);
  const [touched, setTouched] = useState(INITIAL_TOUCHED);
  const [result, setResult] = useState(null);
  const [calculationError, setCalculationError] = useState('');

  const handleInputChange = (field, value) => {
    setInputs((prev) => ({ ...prev, [field]: value }));
    setResult(null);
    setCalculationError('');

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
    setResult(null);
    setCalculationError('');

    if (inputs.tenure.trim() !== '' || touched.tenure) {
      setErrors((prev) => ({
        ...prev,
        tenure: validateTenure(inputs.tenure, unit).error,
      }));
    }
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
      setResult(null);
      setCalculationError('');
      return;
    }

    try {
      const computed = calculateEmi(validation.values);
      setResult(computed);
      setCalculationError('');
    } catch (err) {
      setResult(null);
      setCalculationError(err.message || 'Unable to calculate EMI for the entered values.');
    }
  };

  const handleReset = () => {
    setInputs(INITIAL_INPUTS);
    setErrors(INITIAL_ERRORS);
    setTouched(INITIAL_TOUCHED);
    setResult(null);
    setCalculationError('');
  };

  return (
    <main className="app-shell">
      <div className="app-container">
        <Header />
        <div className="dashboard-grid">
          <EmiForm
            inputs={inputs}
            errors={errors}
            calculationError={calculationError}
            onInputChange={handleInputChange}
            onBlur={handleBlur}
            onTenureUnitChange={handleTenureUnitChange}
            onSubmit={handleSubmit}
            onReset={handleReset}
          />
          <EmiResults result={result} />
        </div>
      </div>
    </main>
  );
}
