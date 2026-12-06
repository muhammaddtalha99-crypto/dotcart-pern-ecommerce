import { formatPKR } from '../../utils/format';
import { STATUSES, STATUS_BADGE } from '../../utils/status';
import { LOW_STOCK } from '../../utils/stock';
import CountUp from './CountUp';

const Overview = ({ stats, orders, products, onTab }) => {
  const byStatus = STATUSES.map((s) => ({ s, n: orders.filter((o) => o.status === s).length }));
  const max = Math.max(1, ...byStatus.map((x) => x.n));
  const low = products
    .filter((p) => p.stock <= LOW_STOCK)
    .sort((a, b) => a.stock - b.stock)
    .slice(0, 6);
  const recent = orders.slice(0, 5);

  const cards = [
    { label: 'REVENUE', value: stats.revenue, format: (n) => formatPKR(Math.round(n)) },
    { label: 'ORDERS', value: stats.orders },
    { label: 'PRODUCTS', value: stats.products },
    { label: 'LOW STOCK', value: stats.lowStock, warn: stats.lowStock > 0 },
  ];

  return (
    <div>
      <div className="stat-grid">
        {cards.map((c, i) => (
          <div key={c.label} className={`card stat-card ${c.warn ? 'warn' : ''}`} style={{ '--i': i }}>
            <span className="tag">{c.label}</span>
            <strong>
              <CountUp value={c.value} format={c.format} />
            </strong>
          </div>
        ))}
      </div>

      <div className="ov-grid">
        <div className="card ov-panel">
          <h3>Orders by status</h3>
          <div className="bars">
            {byStatus.map(({ s, n }) => (
              <div key={s} className="bar-row">
                <span className="mono">{s}</span>
                <div className="bar-track">
                  <div className={`bar-fill ${s}`} style={{ '--w': `${(n / max) * 100}%` }} />
                </div>
                <strong className="mono">{n}</strong>
              </div>
            ))}
          </div>
        </div>

        <div className="card ov-panel">
          <div className="ov-head">
            <h3>Low stock</h3>
            <button className="link-btn" onClick={() => onTab('Products')}>
              Manage
            </button>
          </div>
          {low.length === 0 ? (
            <p className="muted">Everything is well stocked.</p>
          ) : (
            <div className="mini-list">
              {low.map((p) => (
                <div key={p._id} className="mini-row">
                  <span>{p.name}</span>
                  <span className={p.stock === 0 ? 'badge badge-err' : 'badge badge-low'}>
                    {p.stock === 0 ? 'Sold out' : `${p.stock} left`}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card ov-panel ov-wide">
          <div className="ov-head">
            <h3>Recent orders</h3>
            <button className="link-btn" onClick={() => onTab('Orders')}>
              View all
            </button>
          </div>
          {recent.length === 0 ? (
            <p className="muted">No orders yet.</p>
          ) : (
            <div className="mini-list">
              {recent.map((o) => (
                <div key={o._id} className="mini-row">
                  <span>
                    <strong className="mono">{o.orderNo}</strong>
                    <span className="muted"> · {o.customer.name}</span>
                  </span>
                  <span className="mini-right">
                    <span className={STATUS_BADGE[o.status]}>{o.status}</span>
                    <strong className="mono">{formatPKR(o.total)}</strong>
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Overview;