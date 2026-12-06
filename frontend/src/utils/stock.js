// one place for the stock rules, so the card, cart, product page and admin all agree
export const LOW_STOCK = 5; // this many or fewer = "low stock" (same number as the backend stats)

// state of a stock number: 'out' | 'low' | 'ok'
export const stockState = (n) => (n <= 0 ? 'out' : n <= LOW_STOCK ? 'low' : 'ok');

// "12 in stock" / "Only 3 left" / "Sold out"
export const stockLabel = (n) => {
  const s = stockState(n);
  if (s === 'out') return 'Sold out';
  if (s === 'low') return `Only ${n} left`;
  return `${n} in stock`;
};

// percent off, e.g. 20 for Rs 1000 -> Rs 800 (0 if no discount)
export const discountPct = (price, oldPrice) =>
  oldPrice > price ? Math.round(((oldPrice - price) / oldPrice) * 100) : 0;

// product added in the last 14 days
export const isNew = (createdAt) => !!createdAt && Date.now() - new Date(createdAt).getTime() < 14 * 24 * 3600 * 1000;
