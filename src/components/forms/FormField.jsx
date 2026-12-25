import React from 'react';

export default function FormField({
  label,
  name,
  type = 'text',
  value,
  onChange,
  options = [],
  placeholder,
  required = false,
  disabled = false,
  error,
  helper,
  span2 = false,
  rows = 3,
  min,
  max,
  step,
  autoComplete,
  endAdornment,
}) {
  const inputId = `field-${name}`;
  const errorClass = error ? 'has-error' : '';

  let control;
  if (type === 'select') {
    control = (
      <select
        id={inputId}
        name={name}
        value={value ?? ''}
        onChange={onChange}
        disabled={disabled}
        className={`form-select ${errorClass}`}
        aria-invalid={Boolean(error)}
      >
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((opt) => {
          const val = typeof opt === 'object' ? opt.value : opt;
          const lbl = typeof opt === 'object' ? opt.label : opt;
          return (
            <option key={val} value={val}>
              {lbl}
            </option>
          );
        })}
      </select>
    );
  } else if (type === 'textarea') {
    control = (
      <textarea
        id={inputId}
        name={name}
        rows={rows}
        value={value ?? ''}
        onChange={onChange}
        placeholder={placeholder}
        disabled={disabled}
        className={`form-textarea ${errorClass}`}
        aria-invalid={Boolean(error)}
      />
    );
  } else if (endAdornment) {
    control = (
      <div className="input-with-action">
        <input
          id={inputId}
          name={name}
          type={type}
          value={value ?? ''}
          onChange={onChange}
          placeholder={placeholder}
          disabled={disabled}
          min={min}
          max={max}
          step={step}
          autoComplete={autoComplete}
          className={`form-input ${errorClass}`}
          aria-invalid={Boolean(error)}
        />
        {endAdornment}
      </div>
    );
  } else {
    control = (
      <input
        id={inputId}
        name={name}
        type={type}
        value={value ?? ''}
        onChange={onChange}
        placeholder={placeholder}
        disabled={disabled}
        min={min}
        max={max}
        step={step}
        autoComplete={autoComplete}
        className={`form-input ${errorClass}`}
        aria-invalid={Boolean(error)}
      />
    );
  }

  return (
    <div className={`form-field ${span2 ? 'span-2' : ''}`}>
      {label && (
        <label htmlFor={inputId} className="form-label">
          {label}
          {required && <span className="form-required">*</span>}
        </label>
      )}
      {control}
      {error ? (
        <span className="form-error" role="alert">
          {error}
        </span>
      ) : helper ? (
        <span className="form-helper">{helper}</span>
      ) : null}
    </div>
  );
}
