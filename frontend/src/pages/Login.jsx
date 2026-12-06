import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { login } from '../features/auth/authSlice';
import { toast } from '../utils/toast';
import AuthShell from '../components/AuthShell';
import Field from '../components/Field';
import PasswordInput from '../components/PasswordInput';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const validate = (f) => {
  const e = {};
  if (!EMAIL_RE.test(f.email.trim())) e.email = 'Enter a valid email address';
  if (!f.password) e.password = 'Enter your password';
  return e;
};

const Login = () => {
  const dispatch = useDispatch();
  const location = useLocation();
  const justRegistered = Boolean(location.state && location.state.registered);
  const [form, setForm] = useState({ email: (location.state && location.state.email) || '', password: '' });
  const [touched, setTouched] = useState({});
  const [busy, setBusy] = useState(false);
  const [serverError, setServerError] = useState('');

  const errors = validate(form);
  const setField = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));
  const blur = (key) => () => setTouched((t) => ({ ...t, [key]: true }));
  const showError = (key) => (touched[key] ? errors[key] : '');

  const submit = async (e) => {
    e.preventDefault();
    setTouched({ email: true, password: true });
    setServerError('');
    if (Object.keys(errors).length > 0) return;

    setBusy(true);
    try {
      const res = await dispatch(login({ email: form.email.trim(), password: form.password })).unwrap();
      toast.success(`Welcome back, ${res.user.name.split(' ')[0]}`);
      // GuestOnly sends the user to the page they came from
    } catch (message) {
      setServerError(message);
      setBusy(false);
    }
  };

  const fillDemo = (email, password) => {
    setForm({ email, password });
    setTouched({});
    setServerError('');
  };

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Log in to see your orders and check out faster."
      footer={
        <>
          New here? <Link to="/register">Create an account</Link>
        </>
      }
    >
      <form className="auth-form" onSubmit={submit} noValidate>
        {justRegistered && (
          <div className="alert alert-ok" role="status">
            <span>Account created successfully. Log in with your new password to continue.</span>
          </div>
        )}
        <Field label="Email" error={showError('email')}>
          <input
            className="input"
            type="email"
            value={form.email}
            onChange={setField('email')}
            onBlur={blur('email')}
            placeholder="you@example.com"
            autoComplete="email"
            autoFocus={!justRegistered}
          />
        </Field>
        <Field label="Password" error={showError('password')}>
          <PasswordInput
            value={form.password}
            onChange={setField('password')}
            onBlur={blur('password')}
            placeholder="Your password"
            autoComplete="current-password"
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
              Logging in…
            </>
          ) : (
            'Log in'
          )}
        </button>

        <div className="demo-row">
          <span className="tag">TRY A DEMO</span>
          <button type="button" className="btn btn-soft btn-sm" onClick={() => fillDemo('talha@dotcart.com', 'talha123')}>
            Demo user
          </button>
          <button type="button" className="btn btn-soft btn-sm" onClick={() => fillDemo('admin@dotcart.com', 'admin123')}>
            Demo admin
          </button>
        </div>
      </form>
    </AuthShell>
  );
};

export default Login;