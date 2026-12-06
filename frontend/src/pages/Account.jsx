import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { api } from '../api/client';
import { logout } from '../features/auth/authSlice';
import { setCartOpen } from '../features/ui/uiSlice';
import { addToCartChecked } from '../features/cart/cartActions';
import { formatPKR } from '../utils/format';
import { toast } from '../utils/toast';
import EmptyState from '../components/EmptyState';
import Icon from '../components/Icon';
import StepBar from '../components/StepBar';
import ClaimOrder from '../components/ClaimOrder';

const FLOW = ['placed', 'packed', 'shipped', 'delivered'];
const FLOW_LABELS = ['Placed', 'Packed', 'Shipped', 'Delivered'];

const STATUS_BADGE = {
  placed: 'badge',
  packed: 'badge badge-accent',
  shipped: 'badge badge-accent',
  delivered: 'badge badge-ok',
  cancelled: 'badge badge-err',
};

const OrderCard = ({ order }) => {
  const dispatch = useDispatch();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  const current = order.status === 'delivered' ? FLOW.length : FLOW.indexOf(order.status);
  const count = order.items.reduce((n, i) => n + i.qty, 0);

  const reorder = async () => {
    setBusy(true);
    for (const item of order.items) {
      // eslint-disable-next-line no-await-in-loop
      await dispatch(addToCartChecked({ _id: item.product }, item.qty));
    }
    setBusy(false);
    dispatch(setCartOpen(true));
  };

  return (
    <div className={`card order ${open ? 'open' : ''}`}>
      <button className="order-top" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
        <div className="order-id">
          <strong className="mono">{order.orderNo}</strong>
          <span className="tag">
            {new Date(order.createdAt).toLocaleDateString('en-GB')} · {count} item{count === 1 ? '' : 's'}
          </span>
        </div>
        <span className={STATUS_BADGE[order.status]}>{order.status}</span>
        <strong className="mono order-total">{formatPKR(order.total)}</strong>
        <span className="chev">
          <Icon name="right" size={18} />
        </span>
      </button>

      <div className="order-body">
        <div className="order-inner">
          <div className="order-pad">
            {order.status !== 'cancelled' && <StepBar steps={FLOW_LABELS} current={current} />}

            {order.items.map((i) => (
              <div key={i.sku} className="oi">
                <span>
                  {i.qty} × {i.name}
                </span>
                <span className="mono">{formatPKR(i.price * i.qty)}</span>
              </div>
            ))}
            <div className="oi muted">
              <span>Shipping</span>
              <span className="mono">{order.shipping === 0 ? 'Free' : formatPKR(order.shipping)}</span>
            </div>

            <p className="muted small order-addr">
              Delivering to {order.customer.name}, {order.customer.address}, {order.customer.city}
            </p>

            <button className="btn btn-soft btn-sm" onClick={reorder} disabled={busy}>
              {busy ? 'Adding…' : 'Reorder'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const Account = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const user = useSelector((s) => s.auth.user);
  const token = useSelector((s) => s.auth.token);

  const [orders, setOrders] = useState(null);
  const [error, setError] = useState('');
  const [tries, setTries] = useState(0);

  useEffect(() => {
    let alive = true;
    api
      .get('/orders/mine', token)
      .then((data) => {
        if (alive) setOrders(data);
      })
      .catch((err) => {
        if (alive) setError(err.message);
      });
    return () => {
      alive = false;
    };
  }, [token, tries]);

  const retry = () => {
    setError('');
    setOrders(null);
    setTries((t) => t + 1);
  };

  const onLogout = () => {
    dispatch(logout());
    toast.info('You are logged out');
    navigate('/');
  };

  if (!user) return null;

  const spent = orders ? orders.filter((o) => o.status !== 'cancelled').reduce((s, o) => s + o.total, 0) : 0;

  return (
    <section className="container acc">
      <header className="acc-head">
        <span className="avatar lg">{user.name.charAt(0).toUpperCase()}</span>
        <div className="acc-info">
          <h1 className="display section-title">{user.name}</h1>
          <p className="muted">
            {user.email} {user.role === 'admin' && <span className="badge badge-accent">Admin</span>}
          </p>
        </div>
        {user.role === 'admin' && (
          <Link to="/admin" className="btn btn-soft">
            Admin dashboard
          </Link>
        )}
        <button className="btn btn-ghost" onClick={onLogout}>
          <Icon name="logout" size={18} /> Log out
        </button>
      </header>

      <div className="stats">
        <div className="card stat">
          <span className="tag">ORDERS</span>
          <strong className="mono">{orders ? orders.length : '–'}</strong>
        </div>
        <div className="card stat">
          <span className="tag">TOTAL SPENT</span>
          <strong className="mono">{orders ? formatPKR(spent) : '–'}</strong>
        </div>
        <div className="card stat">
          <span className="tag">MEMBER SINCE</span>
          <strong className="mono">{new Date().getFullYear()}</strong>
        </div>
      </div>

      <h2 className="acc-title">Order history</h2>

      <ClaimOrder onClaimed={(o) => setOrders((list) => [o, ...(list || []).filter((x) => x._id !== o._id)])} />

      {error ? (
        <EmptyState
          icon="alert"
          title="Could not load your orders"
          text={error}
          actionLabel="Try again"
          onAction={retry}
        />
      ) : orders === null ? (
        <div className="orders">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="card" style={{ padding: 20 }}>
              <div className="skeleton" style={{ height: 16, width: '40%', marginBottom: 10 }} />
              <div className="skeleton" style={{ height: 12, width: '25%' }} />
            </div>
          ))}
        </div>
      ) : orders.length === 0 ? (
        <EmptyState
          icon="box"
          title="No orders yet"
          text="When you place an order while logged in, it shows up here."
          actionLabel="Start shopping"
          onAction={() => navigate('/shop')}
        />
      ) : (
        <div className="orders">
          {orders.map((o) => (
            <OrderCard key={o._id} order={o} />
          ))}
        </div>
      )}
    </section>
  );
};

export default Account;