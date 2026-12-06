import { useEffect, useState } from 'react';

const defaultFormat = (n) => Math.round(n).toLocaleString('en-PK');

const CountUp = ({ value, format = defaultFormat, duration = 900 }) => {
  const [n, setN] = useState(0);

  useEffect(() => {
    let raf;
    const start = performance.now();
    const tick = (now) => {
      const t = Math.min((now - start) / duration, 1);
      setN(value * (1 - Math.pow(1 - t, 3))); // ease out
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, duration]);

  return <>{format(n)}</>;
};

export default CountUp;