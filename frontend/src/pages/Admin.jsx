import { useCallback, useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { api } from '../api/client';
import { toast } from '../utils/toast';
import EmptyState from '../components/EmptyState';
import Icon from '../components/Icon';
import Overview from '../components/admin/Overview';
import ProductsTab from '../components/admin/ProductsTab';
import OrdersTab from '../components/admin/OrdersTab';

const TABS = ['Overview', 'Products', 'Orders'];

const Admin = () => {
  const token = useSelector((s) => s.auth.token);
  const [tab, setTab] = useState('Overview');
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [savingId, setSavingId] = useState(null);

  const load = useCallback(async () => {
    try {
      const [stats, orders, products] = await Promise.all([
        api.get('/orders/stats', token),
        api.get('/orders', token),
        api.get('/products?limit=50&sort=new'),
      ]);
      setData({ stats, orders, products: products.items });
      setError('');
    } catch (err) {
      setError(err.message);
    }
  }, [token]);

  useEffect(() => {
    load();
  }, [load]);

  const retry = () => {
    setError('');
    setData(null);
    load();
  };

  const onStatus = async (id, status) => {
    setSavingId(id);
    try {
      const updated = await api.patch(`/orders/${id}`, { status }, token);
      setData((d) => ({ ...d, orders: d.orders.map((o) => (o._id === id ? updated : o)) }));
      toast.success(`${updated.orderNo} marked ${status}`);
      load(); // refresh revenue and stock numbers
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSavingId(null);
    }
  };

  return (
    <section className="container admin">
      <header className="admin-head">
        <div>
          <span className="tag">ADMIN</span>
          <h1 className="display section-title">Dashboard</h1>
        </div>
        <button className="btn btn-ghost btn-sm" onClick={retry}>
          <Icon name="refresh" size={16} /> Refresh
        </button>
      </header>

      <div className="seg" style={{ '--n': TABS.length, '--i': TABS.indexOf(tab) }} role="tablist">
        <span className="seg-thumb" />
        {TABS.map((t) => (
          <button key={t} role="tab" aria-selected={tab === t} className={tab === t ? 'active' : ''} onClick={() => setTab(t)}>
            {t}
          </button>
        ))}
      </div>

      <div className="admin-body" key={tab}>
        {error ? (
          <EmptyState icon="alert" title="Could not load the dashboard" text={error} actionLabel="Try again" onAction={retry} />
        ) : !data ? (
          <div className="stat-grid">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="card stat-card">
                <div className="skeleton" style={{ height: 12, width: '40%' }} />
                <div className="skeleton" style={{ height: 30, width: '65%' }} />
              </div>
            ))}
          </div>
        ) : tab === 'Overview' ? (
          <Overview stats={data.stats} orders={data.orders} products={data.products} onTab={setTab} />
        ) : tab === 'Products' ? (
          <ProductsTab products={data.products} onChanged={load} />
        ) : (
          <OrdersTab orders={data.orders} savingId={savingId} onStatus={onStatus} />
        )}
      </div>
    </section>
  );
};

export default Admin;