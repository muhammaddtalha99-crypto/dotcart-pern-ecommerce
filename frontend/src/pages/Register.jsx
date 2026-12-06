import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { register } from '../features/auth/authSlice';
import { toast } from '../utils/toast';
import { SCORE_LABELS, checkPassword, passwordError, passwordScore } from '../utils/password';
import AuthShell from '../components/AuthShell';
import Field from '../components/Field';
import PasswordInput from '../components/PasswordInput';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const validate = (f) => {
  const e = {};
  if (f.name.trim().length < 2) e.name = 'Enter your full name';
  if (!EMAIL_RE.test(f.email.trim())) e.email = 'Enter a valid email address';
  const pwErr = passwordError(f.password);
  if (pwErr) e.password = pwErr;
  if (f.confirm !== f.password) e.confirm = 'Passwords do not match';
  return e;
};

const Register = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [touched, setTouched] = useState({});
  const [busy, setBusy] = useState(false);
  const [serverError, setServerError] = useState('');

  const errors = validate(form);
  const score = passwordScore(form.password);
  const rules = checkPassword(form.password);
  const setField = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));
  const blur = (key) => () => setTouched((t) => ({ ...t, [key]: true }));
  const showError = (key) => (touched[key] ? errors[key] : '');

  const submit = async (e) => {
    e.preventDefault();
    setTouched({ name: true, email: true, password: true, confirm: true });
    setServerError('');
    if (Object.keys(errors).length > 0) return;

    setBusy(true);
    try {
      const res = await dispatch(
        register({ name: form.name.trim(), email: form.email.trim(), password: form.password })
      ).unwrap();
      toast.success('Account created. Please log in.');
      // go to the login page (not the dashboard) with the email already filled in
      navigate('/login', { replace: true, state: { registered: true, email: res.user.email, from: location.state && location.state.from } });
    } catch (message) {
      setServerError(message);
      setBusy(false);
    }
  };

  return (
    <AuthShell
      title="Create your account"
      subtitle="It takes 20 seconds. No payment details needed."
      footer={
        <>
          Already have an account? <Link to="/login">Log in</Link>
        </>
      }
    >
      <form className="auth-form" onSubmit={submit} noValidate>
        <Field label="Full name" error={showError('name')}>
          <input
            className="input"
            value={form.name}
            onChange={setField('name')}
            onBlur={blur('name')}
            placeholder="Muhammad Talha"
            autoComplete="name"
          />
        </Field>
        <Field label="Email" error={showError('email')}>
          <input
            className="input"
            type="email"
            value={form.email}
            onChange={setField('email')}
            onBlur={blur('email')}
            placeholder="you@example.com"
            autoComplete="email"
          />
        </Field>
        <Field label="Password" error={showError('password')}>
          <PasswordInput
            value={form.password}
            onChange={setField('password')}
            onBlur={blur('password')}
            placeholder="Create a strong password"
            autoComplete="new-password"
          />
          {form.password && (
            <div className="meter-wrap">
              <div className="meter">
                {[1, 2, 3, 4].map((n) => (
                  <i key={n} className={score >= n ? `on s${score}` : ''} />
                ))}
              </div>
              <span className={`tag meter-label s${score}`}>{SCORE_LABELS[score].toUpperCase()}</span>
            </div>
          )}
          <ul className="pw-rules" aria-label="Password requirements">
            {rules.map((r) => (
              <li key={r.key} className={r.ok ? 'ok' : ''}>
                <i aria-hidden="true">{r.ok ? '✓' : ''}</i>
                {r.label}
              </li>
            ))}
          </ul>
        </Field>
        <Field label="Confirm password" error={showError('confirm')}>
          <PasswordInput
            value={form.confirm}
            onChange={setField('confirm')}
            onBlur={blur('confirm')}
            placeholder="Type it again"
            autoComplete="new-password"
          />
        </Field>

        {serverError && (
          <div className="alert" role="alert">
            {serverError}
          </div>
        )}

        <button className="btn btn-primary btn-lg" disabled={busy}>
          {busy ? (
            <>
              <span className="loader btn-loader">
                <i />
                <i />
                <i />
              </span>
              Creating account…
            </>
          ) : (
            'Create account'
          )}
        </button>
      </form>
    </AuthShell>
  );
};

export default Register;