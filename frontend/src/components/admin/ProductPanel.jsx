import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { useSelector } from 'react-redux';
import { api } from '../../api/client';
import { CATEGORIES } from '../../utils/categories';
import { formatPKR } from '../../utils/format';
import { LOW_STOCK, discountPct, stockState } from '../../utils/stock';
import { toast } from '../../utils/toast';
import Field from '../Field';
import Icon from '../Icon';
import ProductImage from '../ProductImage';

const slugify = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

const BLANK = {
  sku: '',
  name: '',
  slug: '',
  tagline: '',
  description: '',
  category: 'Boards',
  price: '',
  oldPrice: '',
  stock: '',
  image: '',
  accent: '#ff5a1f',
  tags: '',
  featured: false,
  specs: [{ k: '', v: '' }],
};

const fromProduct = (p) => ({
  sku: p.sku,
  name: p.name,
  slug: p.slug,
  tagline: p.tagline || '',
  description: p.description || '',
  category: p.category,
  price: String(p.price),
  oldPrice: p.oldPrice ? String(p.oldPrice) : '',
  stock: String(p.stock),
  image: p.image || '',
  accent: p.accent || '#ff5a1f',
  tags: (p.tags || []).join(', '),
  featured: Boolean(p.featured),
  specs: p.specs && p.specs.length ? p.specs.map(({ k, v }) => ({ k, v })) : [{ k: '', v: '' }],
});

const validate = (f) => {
  const e = {};
  if (f.sku.trim().length < 3) e.sku = 'Enter a SKU, e.g. DC-X01';
  if (f.name.trim().length < 2) e.name = 'Enter a product name';
  if (!/^[a-z0-9-]+$/.test(f.slug)) e.slug = 'Use lowercase letters, numbers and dashes';
  if (!(Number(f.price) > 0)) e.price = 'Enter a price above 0';
  if (f.stock === '' || !Number.isInteger(Number(f.stock)) || Number(f.stock) < 0) e.stock = 'Whole number, 0 or more';
  return e;
};

const ProductPanel = ({ product, onClose, onSaved }) => {
  const token = useSelector((s) => s.auth.token);
  const isEdit = Boolean(product);

  const initial = useMemo(() => (product ? fromProduct(product) : BLANK), [product]);
  const [form, setForm] = useState(initial);
  const dirty = JSON.stringify(form) !== JSON.stringify(initial);
  const [slugEdited, setSlugEdited] = useState(isEdit);
  const [tried, setTried] = useState(false);
  const [busy, setBusy] = useState(false);
  const [serverError, setServerError] = useState('');
  const [uploading, setUploading] = useState(false);

  const errors = validate(form);
  const showError = (key) => (tried ? errors[key] : '');

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [onClose]);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const onName = (e) => {
    const name = e.target.value;
    setForm((f) => ({ ...f, name, slug: slugEdited ? f.slug : slugify(name) }));
  };

  const onSlug = (e) => {
    setSlugEdited(true);
    setForm((f) => ({ ...f, slug: e.target.value }));
  };

  const setSpec = (i, key, value) =>
    setForm((f) => ({ ...f, specs: f.specs.map((s, idx) => (idx === i ? { ...s, [key]: value } : s)) }));
  const addSpec = () => setForm((f) => (f.specs.length >= 8 ? f : { ...f, specs: [...f.specs, { k: '', v: '' }] }));
  const removeSpec = (i) =>
    setForm((f) => ({ ...f, specs: f.specs.length === 1 ? [{ k: '', v: '' }] : f.specs.filter((_, idx) => idx !== i) }));

  const onPickImage = async (e) => {
    const file = e.target.files && e.target.files[0];
    e.target.value = ''; // allow picking the same file again
    if (!file) return;
    setServerError('');
    setUploading(true);
    try {
      const { url } = await api.upload('/upload', file, token);
      setForm((f) => ({ ...f, image: url }));
      toast.success('Image uploaded. Press Save to keep it.');
    } catch (err) {
      setServerError(err.message);
    } finally {
      setUploading(false);
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    setTried(true);
    setServerError('');
    if (Object.keys(errors).length > 0) return;

    const payload = {
      sku: form.sku.trim(),
      name: form.name.trim(),
      slug: form.slug.trim(),
      tagline: form.tagline.trim(),
      description: form.description.trim(),
      category: form.category,
      price: Number(form.price),
      oldPrice: Number(form.oldPrice) || 0,
      stock: Number(form.stock),
      image: form.image.trim(),
      accent: form.accent,
      tags: form.tags
        .split(',')
        .map((t) => t.trim().toLowerCase())
        .filter(Boolean),
      featured: form.featured,
      specs: form.specs.filter((s) => s.k.trim() && s.v.trim()),
    };

    setBusy(true);
    try {
      if (isEdit) await api.put(`/products/${product._id}`, payload, token);
      else await api.post('/products', payload, token);
      toast.success(isEdit ? `${payload.name} updated` : `${payload.name} added to the shop`);
      onSaved();
      onClose();
    } catch (err) {
      setServerError(err.message);
      setBusy(false);
    }
  };

  const stockNum = Number(form.stock);
  const sState = form.stock === '' ? 'ok' : stockState(stockNum);
  const off = discountPct(Number(form.price), Number(form.oldPrice));
  const addStock = (n) => setForm((f) => ({ ...f, stock: String((Number(f.stock) || 0) + n) }));

  // clicking the dark area closes the popup, but only if nothing was typed (so work is never lost)
  const onBackdrop = (e) => {
    if (e.target === e.currentTarget && !dirty) onClose();
  };

  return createPortal(
    <div className="pm-backdrop" onMouseDown={onBackdrop}>
      <div className="pm" role="dialog" aria-modal="true" aria-label={isEdit ? 'Edit product' : 'Add product'}>
        <header className="pm-head">
          <div>
            <span className="tag">{isEdit ? 'EDIT PRODUCT' : 'NEW PRODUCT'}</span>
            <h3>{isEdit ? form.name || 'Edit product' : 'Add a product'}</h3>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close">
            <Icon name="x" />
          </button>
        </header>

        <form className="pm-form" onSubmit={submit} noValidate>
          <div className="pm-body">
            <aside className="pm-side">
              <div className="pm-preview" style={{ '--c': form.accent }}>
                <div className="pm-preview-art">
                  {off > 0 && <span className="badge badge-sale">-{off}%</span>}
                  <ProductImage src={form.image.trim()} alt={form.name} category={form.category} accent={form.accent} />
                </div>
                <strong>{form.name || 'Product name'}</strong>
                <p className="muted small">{form.tagline || 'Short tagline appears here'}</p>
                <div className="pm-preview-foot">
                  <span className="price">{Number(form.price) > 0 ? formatPKR(form.price) : 'Rs 0'}</span>
                  <span className={`stock-pill ${sState}`}>
                    <span className="stock-dot" />
                    {sState === 'out' ? 'Sold out' : sState === 'low' ? `Low · ${stockNum} left` : `${stockNum || 0} in stock`}
                  </span>
                </div>
              </div>

              <div className="pm-card">
                <span className="pm-label">Product photo</span>
                <div className="upload-row">
                  <label className={`btn btn-soft btn-sm ${uploading ? 'is-busy' : ''}`}>
                    {uploading ? 'Uploading…' : 'Upload image'}
                    <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" hidden onChange={onPickImage} disabled={uploading} />
                  </label>
                  {form.image && (
                    <button type="button" className="btn btn-ghost btn-sm" onClick={() => setForm((f) => ({ ...f, image: '' }))}>
                      Remove
                    </button>
                  )}
                </div>
                <input className="input" value={form.image} onChange={set('image')} placeholder="…or paste an image link https://" />
              </div>

              <div className="pm-card pm-inline">
                <label className="pm-label" htmlFor="pm-accent">
                  Accent colour
                </label>
                <input id="pm-accent" className="color-input" type="color" value={form.accent} onChange={set('accent')} />
              </div>

              <label className="switch pm-card">
                <span>Featured on the home page</span>
                <input type="checkbox" checked={form.featured} onChange={(e) => setForm((f) => ({ ...f, featured: e.target.checked }))} />
                <i />
              </label>
            </aside>

            <div className="pm-main">
              <section className="pm-sec">
                <h4 className="pm-sec-title">Basic information</h4>
                <div className="form-grid">
                  <Field label="SKU" error={showError('sku')}>
                    <input className="input" value={form.sku} onChange={set('sku')} placeholder="DC-X01" autoFocus />
                  </Field>
                  <Field label="Category">
                    <select className="input" value={form.category} onChange={set('category')}>
                      {CATEGORIES.map((c) => (
                        <option key={c}>{c}</option>
                      ))}
                    </select>
                  </Field>
                  <Field label="Name" error={showError('name')} wide>
                    <input className="input" value={form.name} onChange={onName} placeholder="Dot Clock" />
                  </Field>
                  <Field label="URL slug" error={showError('slug')} wide>
                    <input className="input" value={form.slug} onChange={onSlug} placeholder="dot-clock" />
                  </Field>
                  <Field label="Tagline" wide>
                    <input className="input" value={form.tagline} onChange={set('tagline')} placeholder="One short line" />
                  </Field>
                  <Field label="Description" wide>
                    <textarea
                      className="input textarea"
                      rows={3}
                      value={form.description}
                      onChange={set('description')}
                      placeholder="A few sentences about the product"
                    />
                  </Field>
                  <Field label="Tags (comma separated)" wide>
                    <input className="input" value={form.tags} onChange={set('tags')} placeholder="clock, retro, desk" />
                  </Field>
                </div>
              </section>

              <section className="pm-sec">
                <h4 className="pm-sec-title">Price and stock</h4>
                <div className="form-grid-3">
                  <Field label="Price (Rs)" error={showError('price')}>
                    <input className="input" type="number" min="0" value={form.price} onChange={set('price')} />
                  </Field>
                  <Field label="Old price">
                    <input className="input" type="number" min="0" value={form.oldPrice} onChange={set('oldPrice')} placeholder="optional" />
                  </Field>
                  <Field label={isEdit ? 'Stock (exact number)' : 'Stock quantity'} error={showError('stock')}>
                    <input className={`input ${sState !== 'ok' ? `stock-${sState}` : ''}`} type="number" min="0" value={form.stock} onChange={set('stock')} />
                  </Field>
                </div>
                <div className="restock-row">
                  <span className={`stock-hint ${sState}`}>
                    {form.stock === ''
                      ? 'Customers see this number on the product card and it drops with every order.'
                      : sState === 'out'
                        ? 'Sold out. Customers cannot order this product.'
                        : sState === 'low'
                          ? `Low stock (${LOW_STOCK} or fewer). It shows in red in the shop.`
                          : 'In stock.'}
                  </span>
                  <span className="restock-btns">
                    <span className="muted small">Restock</span>
                    {[10, 25, 50].map((n) => (
                      <button key={n} type="button" className="btn btn-soft btn-sm" onClick={() => addStock(n)}>
                        +{n}
                      </button>
                    ))}
                  </span>
                </div>
              </section>

              <section className="pm-sec">
                <h4 className="pm-sec-title">Spec sheet</h4>
                <div className="spec-edit-list">
                  {form.specs.map((sp, i) => (
                    <div key={i} className="spec-edit">
                      <input className="input" value={sp.k} onChange={(e) => setSpec(i, 'k', e.target.value)} placeholder="Chip" />
                      <input className="input" value={sp.v} onChange={(e) => setSpec(i, 'v', e.target.value)} placeholder="ESP32-S3" />
                      <button type="button" className="icon-btn sm" onClick={() => removeSpec(i)} aria-label="Remove spec row">
                        <Icon name="x" size={16} />
                      </button>
                    </div>
                  ))}
                </div>
                <button type="button" className="btn btn-soft btn-sm" style={{ marginTop: 10 }} onClick={addSpec}>
                  <Icon name="plus" size={16} /> Add spec
                </button>
              </section>

              {serverError && (
                <div className="alert" role="alert">
                  {serverError}
                </div>
              )}
            </div>
          </div>

          <footer className="pm-foot">
            <button type="button" className="btn btn-ghost" onClick={onClose} disabled={busy}>
              Cancel
            </button>
            <button className="btn btn-primary" disabled={busy}>
              {busy ? 'Saving…' : isEdit ? 'Save changes' : 'Add product'}
            </button>
          </footer>
        </form>
      </div>
    </div>,
    document.body
  );
};

export default ProductPanel;
