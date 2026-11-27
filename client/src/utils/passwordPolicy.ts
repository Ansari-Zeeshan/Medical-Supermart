export const PASSWORD_POLICY = {
  minLength: 8,
  hasUpperCase: /[A-Z]/,
  hasLowerCase: /[a-z]/,
  hasNumber: /[0-9]/,
  hasSpecialChar: /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?~`]/,
};

export interface PasswordValidationResult {
  isValid: boolean;
  message?: string;
  checks: {
    hasMinLength: boolean;
    hasUpperCase: boolean;
    hasLowerCase: boolean;
    hasNumber: boolean;
    hasSpecialChar: boolean;
  };
}

export function validatePasswordStrength(password: string): PasswordValidationResult {
  const checks = {
    hasMinLength: (password || '').length >= PASSWORD_POLICY.minLength,
    hasUpperCase: PASSWORD_POLICY.hasUpperCase.test(password || ''),
    hasLowerCase: PASSWORD_POLICY.hasLowerCase.test(password || ''),
    hasNumber: PASSWORD_POLICY.hasNumber.test(password || ''),
    hasSpecialChar: PASSWORD_POLICY.hasSpecialChar.test(password || '')
  };

  const isValid =
    checks.hasMinLength &&
    checks.hasUpperCase &&
    checks.hasLowerCase &&
    checks.hasNumber &&
    checks.hasSpecialChar;

  let message: string | undefined;
  if (!checks.hasMinLength) {
    message = 'Password must be at least 8 characters long.';
  } else if (!checks.hasUpperCase) {
    message = 'Password must contain at least 1 uppercase letter (A-Z).';
  } else if (!checks.hasLowerCase) {
    message = 'Password must contain at least 1 lowercase letter (a-z).';
  } else if (!checks.hasNumber) {
    message = 'Password must contain at least 1 number (0-9).';
  } else if (!checks.hasSpecialChar) {
    message = 'Password must contain at least 1 special symbol (!@#$%^&*).';
  }

  return { isValid, message, checks };
}
