export function isRequired(value) {
  return value !== undefined && value !== null && String(value).trim() !== '';
}

export function isValidPhone(value) {
  if (!value) return false;
  return /^[+\d][\d\s-]{7,18}$/.test(String(value).trim());
}

export function isValidPercentage(value) {
  const n = Number(value);
  return !Number.isNaN(n) && n >= 0 && n <= 100;
}

export function isDateOrderValid(startDate, endDate) {
  if (!startDate || !endDate) return false;
  return new Date(startDate) <= new Date(endDate);
}

export function validateFields(rules) {
  const errors = {};
  Object.entries(rules).forEach(([field, message]) => {
    if (message) errors[field] = message;
  });
  return errors;
}
