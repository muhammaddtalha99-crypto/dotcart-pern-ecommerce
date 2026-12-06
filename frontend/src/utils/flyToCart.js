export const flyToCart = (fromEl, color = '#ff5a1f') => {
  const target = [...document.querySelectorAll('[data-cart-target]')].find(
    (el) => el.getBoundingClientRect().width > 0
  );
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!fromEl || !target || reduce) return;

  const a = fromEl.getBoundingClientRect();
  const b = target.getBoundingClientRect();
  const sx = a.left + a.width / 2 - 14;
  const sy = a.top + a.height / 2 - 14;
  const ex = b.left + b.width / 2 - 14;
  const ey = b.top + b.height / 2 - 14;

  const dot = document.createElement('div');
  dot.className = 'fly-dot';
  dot.style.background = color;
  dot.style.boxShadow = `0 0 18px ${color}`;
  document.body.appendChild(dot);

  const anim = dot.animate(
    [
      { transform: `translate(${sx}px, ${sy}px) scale(1)`, opacity: 1 },
      {
        transform: `translate(${(sx + ex) / 2}px, ${Math.min(sy, ey) - 90}px) scale(1.15)`,
        opacity: 1,
        offset: 0.5,
      },
      { transform: `translate(${ex}px, ${ey}px) scale(0.25)`, opacity: 0.5 },
    ],
    { duration: 750, easing: 'cubic-bezier(.5, 0, .2, 1)' }
  );

  anim.onfinish = () => {
    dot.remove();
    target.classList.remove('bump');
    void target.offsetWidth; // restart the animation
    target.classList.add('bump');
  };
};