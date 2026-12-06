import Icon from './Icon';
import PriceRange from './PriceRange';

const STEP = 100;

const FiltersPanel = ({ filters, meta, update, clearAll, open, onClose }) => {
  const bounds = meta
    ? {
        min: Math.floor(meta.price.min / STEP) * STEP,
        max: Math.ceil(meta.price.max / STEP) * STEP,
      }
    : null;
  const totalCount = meta ? meta.categories.reduce((sum, c) => sum + c.count, 0) : 0;

  return (
    <>
      <div className={`sheet-backdrop ${open ? 'show' : ''}`} onClick={onClose} />
      <aside className={`filters ${open ? 'open' : ''}`}>
        <div className="filters-head">
          <h3>Filters</h3>
          <button className="icon-btn sheet-close" onClick={onClose} aria-label="Close filters">
            <Icon name="x" />
          </button>
        </div>

        <div>
          <h4 className="f-title mono">CATEGORY</h4>
          <div className="f-list">
            {meta ? (
              <>
                <button
                  className={`f-item ${!filters.category ? 'active' : ''}`}
                  onClick={() => update({ category: '' })}
                >
                  All <span>{totalCount}</span>
                </button>
                {meta.categories.map((c) => (
                  <button
                    key={c.name}
                    className={`f-item ${filters.category === c.name ? 'active' : ''}`}
                    onClick={() => update({ category: c.name })}
                  >
                    {c.name} <span>{c.count}</span>
                  </button>
                ))}
              </>
            ) : (
              Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="skeleton" style={{ height: 40 }} />
              ))
            )}
          </div>
        </div>

        <div>
          <h4 className="f-title mono">PRICE</h4>
          {bounds ? (
            <PriceRange
              key={`${filters.min}-${filters.max}`}
              bounds={bounds}
              min={filters.min}
              max={filters.max}
              onCommit={update}
            />
          ) : (
            <div className="skeleton" style={{ height: 50 }} />
          )}
        </div>

        <label className="switch">
          <span>In stock only</span>
          <input
            type="checkbox"
            checked={filters.inStock}
            onChange={(e) => update({ inStock: e.target.checked })}
          />
          <i />
        </label>

        <div className="filters-foot">
          <button className="btn btn-ghost" onClick={clearAll}>
            Clear all
          </button>
          <button className="btn btn-primary" onClick={onClose}>
            Show results
          </button>
        </div>
      </aside>
    </>
  );
};

export default FiltersPanel;