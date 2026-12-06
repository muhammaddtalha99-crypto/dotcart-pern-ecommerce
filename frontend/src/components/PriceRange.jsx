import { useEffect, useRef, useState } from 'react';
import { formatPKR } from '../utils/format';

const STEP = 100;

const PriceRange = ({ bounds, min, max, onCommit }) => {
  const [lo, setLo] = useState(min !== '' ? Number(min) : bounds.min);
  const [hi, setHi] = useState(max !== '' ? Number(max) : bounds.max);
  const timer = useRef(null);

  useEffect(() => () => clearTimeout(timer.current), []);

  const schedule = (a, b) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      onCommit({ min: a <= bounds.min ? '' : a, max: b >= bounds.max ? '' : b });
    }, 400);
  };

  const onLo = (e) => {
    const v = Math.min(Number(e.target.value), hi - STEP);
    setLo(v);
    schedule(v, hi);
  };

  const onHi = (e) => {
    const v = Math.max(Number(e.target.value), lo + STEP);
    setHi(v);
    schedule(lo, v);
  };

  const span = bounds.max - bounds.min || 1;
  const left = ((lo - bounds.min) / span) * 100;
  const right = 100 - ((hi - bounds.min) / span) * 100;

  return (
    <div>
      <div className="range">
        <div className="range-track">
          <div className="range-fill" style={{ left: `${left}%`, right: `${right}%` }} />
        </div>
        <input
          type="range"
          min={bounds.min}
          max={bounds.max}
          step={STEP}
          value={lo}
          onChange={onLo}
          aria-label="Minimum price"
        />
        <input
          type="range"
          min={bounds.min}
          max={bounds.max}
          step={STEP}
          value={hi}
          onChange={onHi}
          aria-label="Maximum price"
        />
      </div>
      <div className="range-vals mono">
        <span>{formatPKR(lo)}</span>
        <span>{formatPKR(hi)}</span>
      </div>
    </div>
  );
};

export default PriceRange;