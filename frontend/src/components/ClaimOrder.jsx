import { useState } from 'react';
import { useSelector } from 'react-redux';
import { api } from '../api/client';
import { toast } from '../utils/toast';

const ClaimOrder = ({ onClaimed }) => {
  const token = useSelector((s) => s.auth.token);
  const [form, setForm] = useState({ orderNo: '', phone: '' });
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const order = await api.patch('/orders/claim', form, token);
      toast.success(`${order.orderNo} added to your account`);
      setForm({ orderNo: '', phone: '' });
      onClaimed(order);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="card claim" onSubmit={submit}>
      <div>
        <strong>Ordered before as a guest?</strong>
        <p className="muted small">Add that order to your account with its order number and phone.</p>
      </div>
      <input className="input" placeholder="Order number" value={form.orderNo}
        onChange={(e) => setForm((f) => ({ ...f, orderNo: e.target.value }))} />
      <input className="input" placeholder="Phone used at checkout" value={form.phone}
        onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} />
      <button className="btn btn-primary" disabled={busy}>{busy ? 'Adding…' : 'Add order'}</button>
    </form>
  );
};

export default ClaimOrder;