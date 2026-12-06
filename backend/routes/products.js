const express = require('express');
const { Op, fn, col, where: sqlWhere, literal } = require('sequelize');
const Product = require('../models/Product');
const { protect, adminOnly } = require('../middleware/auth');
const { asyncHandler, httpError, isUuid } = require('../middleware/error');

const router = express.Router();
const CATEGORIES = Product.CATEGORIES;

const SORTS = {
  new: [['createdAt', 'DESC']],
  popular: [['sold', 'DESC']],
  'price-asc': [['price', 'ASC']],
  'price-desc': [['price', 'DESC']],
  rating: [['rating', 'DESC']],
};

// keep only the fields an admin is allowed to set
const pickEditable = (body) =>
  Object.fromEntries(Product.EDITABLE.filter((k) => body[k] !== undefined).map((k) => [k, body[k]]));

// GET /api/products?q=&category=&min=&max=&sort=&page=&limit=&featured=
router.get(
  '/',
  asyncHandler(async (req, res) => {
    const { q, category, min, max, sort = 'new', featured, inStock } = req.query;
    const page = Math.max(parseInt(req.query.page) || 1, 1);
    const limit = Math.min(parseInt(req.query.limit) || 12, 50);

    const and = [];
    if (q && q.trim()) {
      // ILIKE = case-insensitive search in PostgreSQL ( % and _ are escaped so they match literally )
      const like = `%${q.trim().replace(/[\\%_]/g, '\\$&')}%`;
      and.push({
        [Op.or]: [
          { name: { [Op.iLike]: like } },
          { tagline: { [Op.iLike]: like } },
          { category: { [Op.iLike]: like } },
          { sku: { [Op.iLike]: like } },
          sqlWhere(fn('array_to_string', col('tags'), ' '), { [Op.iLike]: like }),
        ],
      });
    }
    if (category && CATEGORIES.includes(category)) and.push({ category });
    if (min) and.push({ price: { [Op.gte]: Number(min) || 0 } });
    if (max) and.push({ price: { [Op.lte]: Number(max) || 0 } });
    if (featured === 'true') and.push({ featured: true });
    if (inStock === 'true') and.push({ stock: { [Op.gt]: 0 } });

    const { rows, count } = await Product.findAndCountAll({
      where: and.length ? { [Op.and]: and } : {},
      order: SORTS[sort] || SORTS.new,
      offset: (page - 1) * limit,
      limit,
    });

    res.json({ items: rows, total: count, page, pages: Math.max(Math.ceil(count / limit), 1) });
  })
);

// GET /api/products/meta -> categories with counts + price range (for filters UI)
router.get(
  '/meta',
  asyncHandler(async (req, res) => {
    const [cats, range] = await Promise.all([
      Product.findAll({ attributes: ['category', [fn('COUNT', col('id')), 'count']], group: ['category'], raw: true }),
      Product.findOne({ attributes: [[fn('MIN', col('price')), 'min'], [fn('MAX', col('price')), 'max']], raw: true }),
    ]);
    res.json({
      categories: CATEGORIES.map((c) => ({
        name: c,
        count: Number((cats.find((x) => x.category === c) || {}).count || 0),
      })),
      price: { min: Number(range && range.min) || 0, max: Number(range && range.max) || 0 },
    });
  })
);

// GET /api/products/stock?ids=a,b,c -> live stock + price for cart items
router.get(
  '/stock',
  asyncHandler(async (req, res) => {
    const ids = String(req.query.ids || '')
      .split(',')
      .filter(isUuid)
      .slice(0, 50);
    const found = await Product.findAll({ where: { id: ids }, attributes: ['id', 'stock', 'price'] });
    res.json(found);
  })
);

// GET /api/products/:idOrSlug
router.get(
  '/:idOrSlug',
  asyncHandler(async (req, res) => {
    const { idOrSlug } = req.params;
    const product = isUuid(idOrSlug)
      ? await Product.findByPk(idOrSlug)
      : await Product.findOne({ where: { slug: idOrSlug } });
    if (!product) throw httpError(404, 'Product not found');
    const related = await Product.findAll({
      where: { category: product.category, id: { [Op.ne]: product.id } },
      limit: 4,
    });
    res.json({ product, related });
  })
);

// ---------- admin ----------
router.post(
  '/',
  protect,
  adminOnly,
  asyncHandler(async (req, res) => {
    const product = await Product.create(pickEditable(req.body));
    res.status(201).json(product);
  })
);

router.put(
  '/:id',
  protect,
  adminOnly,
  asyncHandler(async (req, res) => {
    const product = isUuid(req.params.id) ? await Product.findByPk(req.params.id) : null;
    if (!product) throw httpError(404, 'Product not found');
    await product.update(pickEditable(req.body)); // validates before saving
    res.json(product);
  })
);

// PATCH /api/products/:id/stock  { delta: +10 | -3 }
// adds/removes stock atomically, so it never overwrites an order placed at the same moment
router.patch(
  '/:id/stock',
  protect,
  adminOnly,
  asyncHandler(async (req, res) => {
    const delta = Math.trunc(Number(req.body.delta));
    if (!delta || !Number.isSafeInteger(delta)) throw httpError(400, 'Delta must be a non-zero whole number');
    if (!isUuid(req.params.id)) throw httpError(404, 'Product not found');
    // one UPDATE statement: the WHERE stops the stock from going below 0
    const [count, rows] = await Product.update(
      { stock: literal(`"stock" + (${delta})`) },
      { where: { id: req.params.id, stock: { [Op.gte]: delta < 0 ? -delta : 0 } }, returning: true }
    );
    if (!count) {
      const exists = await Product.findByPk(req.params.id, { attributes: ['id'] });
      throw httpError(exists ? 400 : 404, exists ? 'Stock cannot go below 0' : 'Product not found');
    }
    res.json(rows[0]);
  })
);

router.delete(
  '/:id',
  protect,
  adminOnly,
  asyncHandler(async (req, res) => {
    const deleted = isUuid(req.params.id) ? await Product.destroy({ where: { id: req.params.id } }) : 0;
    if (!deleted) throw httpError(404, 'Product not found');
    res.json({ message: 'Product deleted' });
  })
);

module.exports = router;
