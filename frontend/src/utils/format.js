export const formatPKR = (n) => `Rs ${Number(n || 0).toLocaleString('en-PK')}`;

// must match backend/routes/orders.js
export const FREE_SHIPPING_OVER = 15000;
export const SHIPPING_FEE = 250;

export const calcTotals = (items) => {
  const subtotal = items.reduce((sum, i) => sum + i.price * i.qty, 0);
  const shipping = subtotal === 0 || subtotal >= FREE_SHIPPING_OVER ? 0 : SHIPPING_FEE;
  return { subtotal, shipping, total: subtotal + shipping };
};