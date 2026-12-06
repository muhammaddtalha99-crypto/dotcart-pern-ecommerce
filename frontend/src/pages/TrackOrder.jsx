import { useState } from 'react';
import { api } from '../api/client';
import Field from '../components/Field';
import Receipt from '../components/Receipt';

const TrackOrder = () => {
  const [form, setForm] = useState({ orderNo: '', phone: '' });
  const [order, setOrder] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const qs = `orderNo=${encodeURIComponent(form.orderNo.trim())}&phone=${encodeURIComponent(form.phone.trim())}`;
      setOrder(await api.get(`/orders/track?${qs}`));
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  if (order) return <Receipt order={order} tracking />;

  return (
    <section className="container auth">
      <div className="card auth-card" style={{ margin: '0 auto' }}>
        <span className="tag">TRACK ORDER</span>
        <h1 className="display auth-title">Where is my order?</h1>
        <p className="muted">No account needed. Enter your order number and the phone number you used at checkout.</p>
        <form className="auth-form" onSubmit={submit} noValidate>
          <Field label="Order number">
            <input className="input" value={form.orderNo} placeholder="DC-XXXXX123"
              onChange={(e) => setForm((f) => ({ ...f, orderNo: e.target.value }))} />
          </Field>
          <Field label="Phone number">
            <input className="input" type="tel" value={form.phone} placeholder="0300 1234567"
              onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} />
          </Field>
          {error && <div className="alert" role="alert">{error}</div>}
          <button className="btn btn-primary btn-lg" disabled={busy}>{busy ? 'Searching…' : 'Track order'}</button>
        </form>
      </div>
    </section>
  );
};

export default TrackOrder;