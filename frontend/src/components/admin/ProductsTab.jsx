import { useState } from 'react';
import { useSelector } from 'react-redux';
import { api } from '../../api/client';
import { formatPKR } from '../../utils/format';
import { stockState } from '../../utils/stock';
import { toast } from '../../utils/toast';
import EmptyState from '../EmptyState';
import Icon from '../Icon';
import ProductImage from '../ProductImage';
import ConfirmDialog from './ConfirmDialog';
import ProductPanel from './ProductPanel';

const ProductsTab = ({ products, onChanged }) => {
  const token = useSelector((s) => s.auth.token);
  const [q, setQ] = useState('');
  const [view, setView] = useState('all'); // all | low | out
  const [panel, setPanel] = useState(null); // null = closed, { product } = open (product null = new)
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const term = q.trim().toLowerCase();
  const counts = {
    all: products.length,
    low: products.filter((p) => stockState(p.stock) === 'low').length,
    out: products.filter((p) => p.stock === 0).length,
  };
  const list = products
    .filter((p) => `${p.name} ${p.sku} ${p.category}`.toLowerCase().includes(term))
    .filter((p) => view === 'all' || (view === 'low' ? stockState(p.stock) === 'low' : p.stock === 0));

  const adjustStock = async (p, delta) => {
    try {
      await api.patch(`/products/${p._id}/stock`, { delta }, token);
      onChanged();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const confirmDelete = async () => {
    setDeleting(true);
    try {
      await api.del(`/products/${toDelete._id}`, token);
      toast.success(`${toDelete.name} deleted`);
      setToDelete(null);
      onChanged();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      <div className="tab-bar">
        <input
          className="input tab-search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search by name, SKU or category…"
          aria-label="Search products"
        />
        <button className="btn btn-primary" onClick={() => setPanel({ product: null })}>
          <Icon name="plus" size={18} /> Add product
        </button>
      </div>

      <div className="chips tab-chips">
        {[
          ['all', 'All products'],
          ['low', 'Low stock'],
          ['out', 'Sold out'],
        ].map(([key, label]) => (
          <button key={key} className={`filter-chip ${key} ${view === key ? 'active' : ''}`} onClick={() => setView(key)}>
            {label} <span className="mono">{counts[key]}</span>
          </button>
        ))}
      </div>

      {list.length === 0 ? (
        <EmptyState title="No products found" text="Try another search, or add a new product." />
      ) : (
        <div className="tbl-wrap">
          <table className="tbl">
            <thead>
              <tr>
                <th>Product</th>
                <th>Category</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Featured</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {list.map((p, i) => (
                <tr key={p._id} style={{ '--i': i }}>
                  <td>
                    <div className="cell-prod">
                      <span className="cell-thumb">
                        <ProductImage src={p.image} alt={p.name} category={p.category} accent={p.accent} />
                      </span>
                      <div>
                        <strong>{p.name}</strong>
                        <div className="tag">{p.sku}</div>
                      </div>
                    </div>
                  </td>
                  <td>{p.category}</td>
                  <td className="mono">{formatPKR(p.price)}</td>
                  <td>
                    <div className="stock-adj">
                      <button type="button" onClick={() => adjustStock(p, -1)} disabled={p.stock < 1} aria-label={`Remove 1 from ${p.name}`}>
                        −
                      </button>
                      <span className={`stock-pill ${stockState(p.stock)}`}>
                        <span className="stock-dot" />
                        {p.stock === 0 ? 'Sold out' : stockState(p.stock) === 'low' ? `Low · ${p.stock}` : p.stock}
                      </span>
                      <button type="button" onClick={() => adjustStock(p, 1)} aria-label={`Add 1 to ${p.name}`}>
                        +
                      </button>
                      <button type="button" className="wide" onClick={() => adjustStock(p, 10)} aria-label={`Add 10 to ${p.name}`}>
                        +10
                      </button>
                      <button type="button" className="wide" onClick={() => adjustStock(p, 50)} aria-label={`Add 50 to ${p.name}`}>
                        +50
                      </button>
                    </div>
                  </td>
                  <td>
                    <span className={`fstar ${p.featured ? 'on' : ''}`}>
                      <Icon name="star" size={18} />
                    </span>
                  </td>
                  <td>
                    <div className="row-actions">
                      <button className="icon-btn sm" onClick={() => setPanel({ product: p })} aria-label={`Edit ${p.name}`}>
                        <Icon name="edit" size={16} />
                      </button>
                      <button className="icon-btn sm" onClick={() => setToDelete(p)} aria-label={`Delete ${p.name}`}>
                        <Icon name="trash" size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {panel && <ProductPanel key={panel.product ? panel.product._id : 'new'} product={panel.product} onClose={() => setPanel(null)} onSaved={onChanged} />}

      {toDelete && (
        <ConfirmDialog
          title="Delete this product?"
          text={`“${toDelete.name}” will be removed from the shop. This cannot be undone.`}
          confirmLabel="Delete"
          busy={deleting}
          onConfirm={confirmDelete}
          onCancel={() => setToDelete(null)}
        />
      )}
    </div>
  );
};

export default ProductsTab;