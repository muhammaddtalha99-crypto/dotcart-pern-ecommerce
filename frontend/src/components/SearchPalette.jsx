import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { api } from '../api/client';
import { setSearchOpen } from '../features/ui/uiSlice';
import { fetchMeta } from '../features/products/productsSlice';
import { parseQuery, toParams } from '../utils/parseQuery';
import { CATEGORIES, CAT_COLORS } from '../utils/categories';
import { formatPKR } from '../utils/format';
import Icon from './Icon';
import PixelArt from './PixelArt';
import ProductImage from './ProductImage';

const RECENT_KEY = 'dc-recent';
const EXAMPLES = ['clock under 12000', 'sensors in stock', 'cheapest audio', 'kit between 5k and 9k'];

const loadRecent = () => {
  try {
    return JSON.parse(localStorage.getItem(RECENT_KEY)) || [];
  } catch (e) {
    return [];
  }
};

const saveRecent = (text) => {
  const t = text.trim();
  if (!t) return;
  try {
    const next = [t, ...loadRecent().filter((x) => x !== t)].slice(0, 5);
    localStorage.setItem(RECENT_KEY, JSON.stringify(next));
  } catch (e) {
    /* storage blocked, ignore */
  }
};

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const Highlight = ({ text, query }) => {
  const words = query.split(/\s+/).filter(Boolean).map(escapeRegex);
  if (!words.length) return text;
  const parts = text.split(new RegExp(`(${words.join('|')})`, 'ig'));
  return parts.map((part, i) => (i % 2 ? <mark key={i}>{part}</mark> : part));
};

const PalRow = ({ item, active, query, total, onHover, onPick }) => {
  const props = {
    type: 'button',
    className: `pal-item ${active ? 'active' : ''}`,
    'data-active': active,
    onMouseMove: onHover,
    onClick: onPick,
  };

  if (item.type === 'product') {
    const p = item.product;
    return (
      <button {...props}>
        <span className="pal-thumb">
          <ProductImage src={p.image} alt={p.name} category={p.category} accent={p.accent} />
        </span>
        <span className="pal-main">
          <strong>
            <Highlight text={p.name} query={query} />
          </strong>
          <small className="mono">
            {p.category} · {p.sku}
            {p.stock === 0 ? ' · sold out' : ''}
          </small>
        </span>
        <span className="pal-price mono">{formatPKR(p.price)}</span>
      </button>
    );
  }

  if (item.type === 'category') {
    return (
      <button {...props}>
        <span className="pal-thumb">
          <PixelArt category={item.name} accent={CAT_COLORS[item.name]} />
        </span>
        <span className="pal-main">
          <strong>{item.name}</strong>
          <small className="mono">{item.count !== null ? `${item.count} items` : 'Browse category'}</small>
        </span>
        <Icon name="arrow" size={18} />
      </button>
    );
  }

  if (item.type === 'all') {
    return (
      <button {...props}>
        <span className="pal-thumb plain">
          <Icon name="arrow" size={18} />
        </span>
        <span className="pal-main">
          <strong>See all results in Shop</strong>
          <small className="mono">{total} match{total === 1 ? '' : 'es'}</small>
        </span>
        <span className="kbd">⇧ ↵</span>
      </button>
    );
  }

  // recent + suggestion
  return (
    <button {...props}>
      <span className="pal-thumb plain">
        <Icon name={item.type === 'recent' ? 'clock' : 'spark'} size={18} />
      </span>
      <span className="pal-main">
        <strong>{item.label}</strong>
      </span>
    </button>
  );
};

const PaletteBody = ({ onClose }) => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const meta = useSelector((s) => s.products.meta);

  const [input, setInput] = useState('');
  const [results, setResults] = useState([]);
  const [total, setTotal] = useState(0);
  const [status, setStatus] = useState('idle'); // idle | loading | done | error
  const [active, setActive] = useState(0);
  const [recent, setRecent] = useState(loadRecent);
  const reqId = useRef(0);
  const inputRef = useRef(null);
  const listRef = useRef(null);

  const parsed = parseQuery(input);
  const hasText = input.trim().length > 0;

  // lock page scroll + close on Escape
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

  useEffect(() => {
    if (!meta) dispatch(fetchMeta());
  }, [dispatch, meta]);

  // debounced live search
  useEffect(() => {
    if (!input.trim()) return undefined;
    const id = ++reqId.current;
    const timer = setTimeout(async () => {
      try {
        const qs = toParams(parseQuery(input), { limit: 6 });
        const data = await api.get(`/products?${qs.toString()}`);
        if (id !== reqId.current) return; // an newer search already started
        setResults(data.items);
        setTotal(data.total);
        setStatus('done');
        setActive(0);
      } catch (err) {
        if (id === reqId.current) setStatus('error');
      }
    }, 250);
    return () => clearTimeout(timer);
  }, [input]);

  // keep the highlighted row visible
  useEffect(() => {
    const el = listRef.current?.querySelector('[data-active="true"]');
    if (el) el.scrollIntoView({ block: 'nearest' });
  }, [active, results]);

  // ----- what to show -----
  const catItems = (meta ? meta.categories : CATEGORIES.map((name) => ({ name, count: null }))).map((c) => ({
    type: 'category',
    key: `c-${c.name}`,
    name: c.name,
    count: c.count,
  }));

  const clearRecent = () => {
    try {
      localStorage.removeItem(RECENT_KEY);
    } catch (e) {
      /* ignore */
    }
    setRecent([]);
  };

  let sections;
  if (hasText) {
    sections = [
      ...(results.length
        ? [{ title: 'Products', items: results.map((p) => ({ type: 'product', key: p._id, product: p })) }]
        : []),
      { title: 'Actions', items: [{ type: 'all', key: 'all' }] },
    ];
  } else {
    sections = [
      ...(recent.length
        ? [
            {
              title: 'Recent',
              action: (
                <button type="button" onClick={clearRecent}>
                  Clear
                </button>
              ),
              items: recent.map((r) => ({ type: 'recent', key: `r-${r}`, label: r })),
            },
          ]
        : []),
      { title: 'Try asking', items: EXAMPLES.map((x) => ({ type: 'suggest', key: `s-${x}`, label: x })) },
      { title: 'Browse', items: catItems },
    ];
  }
  const flat = sections.flatMap((s) => s.items);
  const current = Math.min(active, flat.length - 1);

  // ----- actions -----
  const go = (path) => {
    onClose();
    navigate(path);
  };

  const goAll = () => {
    saveRecent(input);
    go(`/shop?${toParams(parsed).toString()}`);
  };

  const activate = (item) => {
    if (!item) return;
    if (item.type === 'product') {
      saveRecent(input);
      go(`/product/${item.product.slug}`);
    } else if (item.type === 'all') {
      goAll();
    } else if (item.type === 'category') {
      go(`/shop?category=${item.name}`);
    } else {
      setInput(item.label);
      setStatus('loading');
      setActive(0);
      inputRef.current?.focus();
    }
  };

  const onChange = (e) => {
    const value = e.target.value;
    setInput(value);
    setActive(0);
    if (value.trim()) {
      setStatus('loading');
    } else {
      reqId.current += 1; // cancel any search in flight
      setStatus('idle');
    }
  };

  const onKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((current + 1) % flat.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((current - 1 + flat.length) % flat.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (e.shiftKey && hasText) goAll();
      else activate(flat[current]);
    }
  };

  return (
    <>
      <div className="pal-backdrop" onClick={onClose} />
      <div className="pal" role="dialog" aria-modal="true" aria-label="Search products">
        <div className="pal-input">
          <Icon name="search" size={20} />
          <input
            ref={inputRef}
            autoFocus
            value={input}
            onChange={onChange}
            onKeyDown={onKeyDown}
            placeholder="Try “clock under 12000”…"
            aria-label="Search products"
            autoComplete="off"
            spellCheck="false"
          />
          {status === 'loading' && (
            <span className="loader">
              <i />
              <i />
              <i />
            </span>
          )}
          <button type="button" className="pal-esc" onClick={onClose}>
            <span className="kbd">esc</span>
            <span className="pal-cancel">Cancel</span>
          </button>
        </div>

        {hasText && parsed.chips.length > 0 && (
          <div className="pal-chips">
            <span className="tag">UNDERSTOOD</span>
            {parsed.chips.map((c) => (
              <span key={c.key} className="chip static">
                {c.label}
              </span>
            ))}
          </div>
        )}

        <div ref={listRef} className={`pal-list ${status === 'loading' ? 'is-loading' : ''}`}>
          {hasText && status === 'loading' && results.length === 0 && (
            <div className="pal-group">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="pal-item">
                  <div className="skeleton" style={{ width: 44, height: 44, borderRadius: 12 }} />
                  <div style={{ flex: 1 }}>
                    <div className="skeleton" style={{ height: 14, width: '55%', marginBottom: 8 }} />
                    <div className="skeleton" style={{ height: 10, width: '30%' }} />
                  </div>
                </div>
              ))}
            </div>
          )}

          {hasText && status === 'error' && (
            <p className="pal-msg">Could not reach the shop. Is the backend running?</p>
          )}
          {hasText && status === 'done' && results.length === 0 && (
            <p className="pal-msg">No products match “{input.trim()}”.</p>
          )}

          {sections.map((sec) => (
            <div key={sec.title} className="pal-group">
              <div className="pal-title mono">
                <span>{sec.title.toUpperCase()}</span>
                {sec.action}
              </div>
              {sec.items.map((item) => {
                const i = flat.indexOf(item);
                return (
                  <PalRow
                    key={item.key}
                    item={item}
                    active={i === current}
                    query={parsed.q}
                    total={total}
                    onHover={() => setActive(i)}
                    onPick={() => activate(item)}
                  />
                );
              })}
            </div>
          ))}
        </div>

        <div className="pal-foot mono">
          <span>
            <span className="kbd">↑</span>
            <span className="kbd">↓</span> move
          </span>
          <span>
            <span className="kbd">↵</span> open
          </span>
          <span>
            <span className="kbd">⇧ ↵</span> all results
          </span>
          <span>
            <span className="kbd">esc</span> close
          </span>
        </div>
      </div>
    </>
  );
};

const isTyping = (el) =>
  el && (['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName) || el.isContentEditable);

const SearchPalette = () => {
  const dispatch = useDispatch();
  const open = useSelector((s) => s.ui.searchOpen);

  // global shortcuts: "/" and Ctrl/Cmd + K
  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        dispatch(setSearchOpen(!open));
      } else if (e.key === '/' && !open && !isTyping(e.target)) {
        e.preventDefault();
        dispatch(setSearchOpen(true));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [dispatch, open]);

  if (!open) return null;
  return <PaletteBody onClose={() => dispatch(setSearchOpen(false))} />;
};

export default SearchPalette;