import Icon from './Icon';

const getPages = (page, pages) => {
  const set = new Set([1, pages, page - 1, page, page + 1]);
  const list = [...set].filter((n) => n >= 1 && n <= pages).sort((a, b) => a - b);
  const out = [];
  list.forEach((n, i) => {
    if (i && n - list[i - 1] > 1) out.push(`gap-${n}`);
    out.push(n);
  });
  return out;
};

const Pagination = ({ page, pages, onChange }) => {
  if (pages <= 1) return null;

  return (
    <nav className="pager" aria-label="Pagination">
      <button className="pg" disabled={page === 1} onClick={() => onChange(page - 1)} aria-label="Previous page">
        <Icon name="left" size={18} />
      </button>
      {getPages(page, pages).map((n) =>
        typeof n === 'string' ? (
          <span key={n} className="pg-gap">
            …
          </span>
        ) : (
          <button key={n} className={`pg ${n === page ? 'active' : ''}`} onClick={() => onChange(n)}>
            {n}
          </button>
        )
      )}
      <button className="pg" disabled={page === pages} onClick={() => onChange(page + 1)} aria-label="Next page">
        <Icon name="right" size={18} />
      </button>
    </nav>
  );
};

export default Pagination;