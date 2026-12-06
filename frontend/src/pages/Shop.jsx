import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchProducts, fetchMeta } from '../features/products/productsSlice';
import { formatPKR } from '../utils/format';
import ProductCard from '../components/ProductCard';
import ProductSkeleton from '../components/ProductSkeleton';
import FiltersPanel from '../components/FiltersPanel';
import Pagination from '../components/Pagination';
import EmptyState from '../components/EmptyState';
import Icon from '../components/Icon';

const LIMIT = 12;

const SORTS = [
  { value: 'new', label: 'Newest' },
  { value: 'popular', label: 'Most popular' },
  { value: 'price-asc', label: 'Price: low to high' },
  { value: 'price-desc', label: 'Price: high to low' },
  { value: 'rating', label: 'Top rated' },
];

const Shop = () => {
  const dispatch = useDispatch();
  const [params, setParams] = useSearchParams();
  const { items, total, pages, status, error, meta } = useSelector((s) => s.products);
  const [sheetOpen, setSheetOpen] = useState(false);

  const filters = {
    q: params.get('q') || '',
    category: params.get('category') || '',
    min: params.get('min') || '',
    max: params.get('max') || '',
    sort: params.get('sort') || 'new',
    inStock: params.get('inStock') === 'true',
    page: Number(params.get('page')) || 1,
  };

  const load = () => dispatch(fetchProducts({ ...Object.fromEntries(params), limit: LIMIT }));

  useEffect(() => {
    dispatch(fetchMeta());
  }, [dispatch]);

  useEffect(() => {
    dispatch(fetchProducts({ ...Object.fromEntries(params), limit: LIMIT }));
  }, [dispatch, params]);

  // change filters in the URL (page resets to 1 unless we are changing the page)
  const update = (changes, keepPage = false) => {
    const next = new URLSearchParams(params);
    Object.entries(changes).forEach(([key, value]) => {
      if (value === '' || value === null || value === undefined || value === false) next.delete(key);
      else next.set(key, String(value));
    });
    if (!keepPage) next.delete('page');
    setParams(next);
  };

  const clearAll = () => setParams({});

  const changePage = (p) => {
    update({ page: p }, true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const chips = [];
  if (filters.q) chips.push({ key: 'q', label: `“${filters.q}”`, clear: { q: '' } });
  if (filters.category) chips.push({ key: 'category', label: filters.category, clear: { category: '' } });
  if (filters.min || filters.max) {
    const lo = filters.min || (meta ? meta.price.min : 0);
    const hi = filters.max || (meta ? meta.price.max : 0);
    chips.push({ key: 'price', label: `${formatPKR(lo)} – ${formatPKR(hi)}`, clear: { min: '', max: '' } });
  }
  if (filters.inStock) chips.push({ key: 'inStock', label: 'In stock', clear: { inStock: '' } });

  const loading = status === 'loading';
  const showSkeleton = (status === 'idle' || loading) && items.length === 0;

  let content;
  if (status === 'failed') {
    content = (
      <EmptyState
        icon="alert"
        title="Could not load products"
        text={`${error}. Check that the backend is running.`}
        actionLabel="Try again"
        onAction={load}
      />
    );
  } else if (showSkeleton) {
    content = (
      <ul className="grid">
        {Array.from({ length: 8 }).map((_, i) => (
          <ProductSkeleton key={i} index={i} />
        ))}
      </ul>
    );
  } else if (items.length === 0) {
    content = (
      <EmptyState
        title="Nothing matches those filters"
        text="Try a different search or remove a filter."
        actionLabel="Clear filters"
        onAction={clearAll}
      />
    );
  } else {
    content = (
      <ul className={`grid ${loading ? 'is-loading' : ''}`}>
        {items.map((p, i) => (
          <ProductCard key={p._id} product={p} index={i} />
        ))}
      </ul>
    );
  }

  return (
    <section className="container shop">
      <header className="shop-head">
        <span className="tag">SHOP</span>
        <h1 className="display section-title">The lab shelf</h1>
        <p className="muted">
          {showSkeleton ? 'Loading products…' : `${total} product${total === 1 ? '' : 's'} found`}
        </p>
      </header>

      <div className="shop-layout">
        <FiltersPanel
          filters={filters}
          meta={meta}
          update={update}
          clearAll={clearAll}
          open={sheetOpen}
          onClose={() => setSheetOpen(false)}
        />

        <div className="shop-main">
          <div className="toolbar">
            <button className="btn btn-ghost btn-sm filter-btn" onClick={() => setSheetOpen(true)}>
              <Icon name="filter" size={16} />
              Filters
              {chips.length > 0 && <span className="count-dot">{chips.length}</span>}
            </button>

            <div className="chips">
              {chips.map((c) => (
                <span key={c.key} className="chip">
                  {c.label}
                  <button onClick={() => update(c.clear)} aria-label={`Remove ${c.label}`}>
                    <Icon name="x" size={14} />
                  </button>
                </span>
              ))}
              {chips.length > 1 && (
                <button className="chip-clear" onClick={clearAll}>
                  Clear all
                </button>
              )}
            </div>

            <label className="select">
              <select
                value={filters.sort}
                onChange={(e) => update({ sort: e.target.value })}
                aria-label="Sort products"
              >
                {SORTS.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className={`grid-bar ${loading && items.length > 0 ? 'on' : ''}`} />
          {content}
          <Pagination page={filters.page} pages={pages} onChange={changePage} />
        </div>
      </div>
    </section>
  );
};

export default Shop;