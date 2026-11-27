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
  checks?: {
    hasMinLength: boolean;
    hasUpperCase: boolean;
    hasLowerCase: boolean;
    hasNumber: boolean;
    hasSpecialChar: boolean;
  };
}

export function validatePasswordStrength(password: string): PasswordValidationResult {
  if (!password || typeof password !== 'string') {
    return {
      isValid: false,
      message: 'Password is required.',
      checks: {
        hasMinLength: false,
        hasUpperCase: false,
        hasLowerCase: false,
        hasNumber: false,
        hasSpecialChar: false
      }
    };
  }

  const checks = {
    hasMinLength: password.length >= PASSWORD_POLICY.minLength,
    hasUpperCase: PASSWORD_POLICY.hasUpperCase.test(password),
    hasLowerCase: PASSWORD_POLICY.hasLowerCase.test(password),
    hasNumber: PASSWORD_POLICY.hasNumber.test(password),
    hasSpecialChar: PASSWORD_POLICY.hasSpecialChar.test(password)
  };

  if (!checks.hasMinLength) {
    return { isValid: false, message: 'Password must be at least 8 characters long.', checks };
  }
  if (!checks.hasUpperCase) {
    return { isValid: false, message: 'Password must contain at least 1 uppercase letter (A-Z).', checks };
  }
  if (!checks.hasLowerCase) {
    return { isValid: false, message: 'Password must contain at least 1 lowercase letter (a-z).', checks };
  }
  if (!checks.hasNumber) {
    return { isValid: false, message: 'Password must contain at least 1 number (0-9).', checks };
  }
  if (!checks.hasSpecialChar) {
    return { isValid: false, message: 'Password must contain at least 1 special symbol (e.g. !@#$%^&*).', checks };
  }

  return { isValid: true, checks };
}
