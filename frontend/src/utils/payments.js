export const PAYMENT_METHODS = [
  { id: 'cod', label: 'Cash on delivery', hint: 'Pay in cash when your order arrives.', manual: false },
  {
    id: 'easypaisa',
    label: 'Easypaisa',
    hint: 'Send the total to this account, then enter the transaction ID.',
    account: '0300 1234567',
    holder: 'Muhammad Talha',
    manual: true,
  },
  {
    id: 'jazzcash',
    label: 'JazzCash',
    hint: 'Send the total to this account, then enter the transaction ID.',
    account: '0311 1234567',
    holder: 'Muhammad Talha',
    manual: true,
  },
  {
    id: 'bank',
    label: 'Bank transfer',
    hint: 'Transfer the total to this account, then enter the reference number.',
    account: 'PK00 HABB 0000 0000 0000 0000',
    holder: 'Muhammad Talha · HBL',
    manual: true,
  },
];

export const PAYMENT_LABELS = Object.fromEntries(PAYMENT_METHODS.map((m) => [m.id, m.label]));