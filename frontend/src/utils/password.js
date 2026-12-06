// strong password rules (same rules as backend/routes/auth.js)
export const PASSWORD_RULES = [
  { key: 'len', label: 'At least 8 characters', test: (p) => p.length >= 8 },
  { key: 'lower', label: 'One lowercase letter (a-z)', test: (p) => /[a-z]/.test(p) },
  { key: 'upper', label: 'One uppercase letter (A-Z)', test: (p) => /[A-Z]/.test(p) },
  { key: 'digit', label: 'One number (0-9)', test: (p) => /\d/.test(p) },
  { key: 'symbol', label: 'One symbol (! @ # $ ...)', test: (p) => /[^A-Za-z0-9]/.test(p) },
];

// returns the rules with a `ok` flag
export const checkPassword = (p) => PASSWORD_RULES.map((r) => ({ ...r, ok: r.test(p) }));

// first rule that fails, or '' when the password is strong
export const passwordError = (p) => {
  if (p.length < 8) return 'Password must be at least 8 characters';
  const bad = checkPassword(p).find((r) => !r.ok);
  return bad ? `Password needs: ${bad.label.toLowerCase()}` : '';
};

// 0 (empty) to 4 (strong): based on how many rules pass and how long it is
export const passwordScore = (p) => {
  if (!p) return 0;
  const passed = checkPassword(p).filter((r) => r.ok).length;
  if (passed <= 2) return 1;
  if (passed === 3) return 2;
  if (passed === 4) return 3;
  return p.length >= 12 ? 4 : 3; // all rules met: 12+ characters is "Strong"
};
export const SCORE_LABELS = ['', 'Weak', 'Fair', 'Good', 'Strong'];
