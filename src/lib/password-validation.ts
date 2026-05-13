export const PASSWORD_RULES = [
  { test: (p: string) => p.length >= 8, message: "At least 8 characters" },
  { test: (p: string) => /[A-Z]/.test(p), message: "At least 1 uppercase letter" },
  { test: (p: string) => /[a-z]/.test(p), message: "At least 1 lowercase letter" },
  { test: (p: string) => /[0-9]/.test(p), message: "At least 1 number" },
  { test: (p: string) => /[!@#$%^&*(),.?":{}|<>]/.test(p), message: "At least 1 special character" },
];

export function validatePassword(password: string): { valid: boolean; errors: string[] } {
  const errors = PASSWORD_RULES.filter(rule => !rule.test(password)).map(rule => rule.message);
  return { valid: errors.length === 0, errors };
}
