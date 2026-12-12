export function InputField({
  id,
  label,
  hint,
  value,
  onChange,
  onBlur,
  placeholder,
  prefix,
  suffix,
  error,
  helperText,
  slider,
}) {
  const errorId = `${id}-error`;

  return (
    <div className="field-group">
      <div className="field-label-row">
        <label className="field-label" htmlFor={id}>
          {label}
        </label>
        {hint && <span className="field-hint">{hint}</span>}
      </div>

      <div className={`input-control${error ? ' input-control--error' : ''}`}>
        {prefix && (
          <span className="input-affix" aria-hidden="true">
            {prefix}
          </span>
        )}

        <input
          id={id}
          name={id}
          type="text"
          inputMode="decimal"
          autoComplete="off"
          className="input-element"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onBlur={onBlur}
          placeholder={placeholder}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
        />

        {suffix && (
          <span className="input-affix input-affix--suffix" aria-hidden="true">
            {suffix}
          </span>
        )}
      </div>

      {slider && (
        <div className="slider-wrap">
          <input
            type="range"
            className="range-slider"
            min={slider.min}
            max={slider.max}
            step={slider.step}
            value={slider.value}
            onChange={(e) => onChange(e.target.value)}
            aria-label={`${label} slider`}
          />
          <div className="slider-bounds">
            <span>{slider.minLabel}</span>
            <span>{slider.maxLabel}</span>
          </div>
        </div>
      )}

      {helperText && !error && <p className="field-helper-value">{helperText}</p>}

      {error && (
        <p id={errorId} className="field-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
