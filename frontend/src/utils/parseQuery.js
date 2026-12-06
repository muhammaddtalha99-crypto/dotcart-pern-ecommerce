import { formatPKR } from './format';

const CATEGORY_WORDS = {
  board: 'Boards',
  boards: 'Boards',
  sensor: 'Sensors',
  sensors: 'Sensors',
  desk: 'Desk',
  audio: 'Audio',
  carry: 'Carry',
  bag: 'Carry',
  bags: 'Carry',
};

const SORT_WORDS = {
  cheap: 'price-asc',
  cheapest: 'price-asc',
  lowest: 'price-asc',
  expensive: 'price-desc',
  priciest: 'price-desc',
  premium: 'price-desc',
  popular: 'popular',
  trending: 'popular',
  bestseller: 'popular',
  bestsellers: 'popular',
  newest: 'new',
  latest: 'new',
};

const SORT_LABELS = {
  'price-asc': 'Cheapest first',
  'price-desc': 'Priciest first',
  popular: 'Most popular',
  rating: 'Top rated',
  new: 'Newest first',
};

const FILLER = new Set(['in', 'for', 'the', 'a', 'an', 'show', 'me', 'find', 'with']);

// a number like 5000, 5,000, 5k, rs 5000, pkr 5000
const NUM = String.raw`(?:rs\.?\s*|pkr\s*)?(\d[\d,]*(?:\.\d+)?k?)`;
const RE_BETWEEN = new RegExp(String.raw`\bbetween\s+${NUM}\s+(?:and|to)\s+${NUM}`);
const RE_UNDER = new RegExp(String.raw`(?:\b(?:under|below|less than|cheaper than|max)\s+|<\s*)${NUM}`);
const RE_OVER = new RegExp(String.raw`(?:\b(?:over|above|more than|min)\s+|>\s*)${NUM}`);
const RE_STOCK = /\bin stock\b|\binstock\b|\bavailable\b/;
const RE_TOP = /\btop[\s-]?rated\b|\bbest rated\b/;

const toNum = (str) => {
  const clean = str.replace(/,/g, '');
  const n = parseFloat(clean);
  return clean.endsWith('k') ? Math.round(n * 1000) : Math.round(n);
};

export const parseQuery = (input) => {
  let s = ` ${input.toLowerCase()} `;
  const f = { category: '', min: '', max: '', sort: '', inStock: false };

  const cut = (re, onMatch) => {
    const m = re.exec(s);
    if (!m) return;
    onMatch(m);
    s = s.replace(m[0], ' ');
  };

  cut(RE_BETWEEN, (m) => {
    const a = toNum(m[1]);
    const b = toNum(m[2]);
    f.min = Math.min(a, b);
    f.max = Math.max(a, b);
  });
  cut(RE_UNDER, (m) => {
    f.max = toNum(m[1]);
  });
  cut(RE_OVER, (m) => {
    f.min = toNum(m[1]);
  });
  cut(RE_STOCK, () => {
    f.inStock = true;
  });
  cut(RE_TOP, () => {
    f.sort = 'rating';
  });

  const rest = [];
  s.split(/\s+/)
    .filter(Boolean)
    .forEach((word) => {
      if (CATEGORY_WORDS[word] && !f.category) f.category = CATEGORY_WORDS[word];
      else if (SORT_WORDS[word] && !f.sort) f.sort = SORT_WORDS[word];
      else if (!FILLER.has(word)) rest.push(word);
    });

  // chips shown to the user ("what I understood")
  const chips = [];
  if (f.category) chips.push({ key: 'category', label: f.category });
  if (f.min !== '' && f.max !== '') chips.push({ key: 'price', label: `${formatPKR(f.min)} – ${formatPKR(f.max)}` });
  else if (f.max !== '') chips.push({ key: 'price', label: `Under ${formatPKR(f.max)}` });
  else if (f.min !== '') chips.push({ key: 'price', label: `Over ${formatPKR(f.min)}` });
  if (f.inStock) chips.push({ key: 'stock', label: 'In stock' });
  if (f.sort) chips.push({ key: 'sort', label: SORT_LABELS[f.sort] });

  return { q: rest.join(' '), ...f, chips };
};

// turns a parsed query into URL params (works for the API and for /shop)
export const toParams = (p, extra = {}) => {
  const params = new URLSearchParams();
  const all = {
    q: p.q,
    category: p.category,
    min: p.min,
    max: p.max,
    sort: p.sort,
    inStock: p.inStock ? 'true' : '',
    ...extra,
  };
  Object.entries(all).forEach(([key, value]) => {
    if (value !== '' && value !== undefined && value !== null) params.set(key, String(value));
  });
  return params;
};