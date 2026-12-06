const express = require("express");
const { Op, literal } = require("sequelize");
const { sequelize } = require("../config/db");
const { Product, Order, OrderItem } = require("../models");
const { protect, optionalAuth, adminOnly } = require("../middleware/auth");
const { asyncHandler, httpError, isUuid } = require("../middleware/error");

const router = express.Router();

const FREE_SHIPPING_OVER = 15000;
const SHIPPING_FEE = 250;

const makeOrderNo = () =>
  "DC-" +
  Date.now().toString(36).toUpperCase().slice(-5) +
  Math.floor(100 + Math.random() * 900);

const PAY_METHODS = ["cod", "easypaisa", "jazzcash", "bank"];
const digits = (s) => String(s || "").replace(/\D/g, "");

// every order is loaded together with its items, newest first, items in cart order
const WITH_ITEMS = [{ model: OrderItem, as: "items" }];
const ITEM_ORDER = [{ model: OrderItem, as: "items" }, "position", "ASC"];
const loadOrder = (id, options = {}) =>
  Order.findByPk(id, { include: WITH_ITEMS, order: [ITEM_ORDER], ...options });

// find an order by order number + phone (last 10 digits must match)
const findByNoAndPhone = async (orderNo, phone) => {
  const no = String(orderNo || "").trim().toUpperCase();
  const ph = digits(phone);
  const order =
    ph.length >= 10
      ? await Order.findOne({ where: { orderNo: no }, include: WITH_ITEMS, order: [ITEM_ORDER] })
      : null;
  if (!order || digits(order.customerPhone).slice(-10) !== ph.slice(-10))
    throw httpError(404, "No order found with that order number and phone number");
  return order;
};

// POST /api/orders (guest or logged in)
router.post(
  "/",
  optionalAuth,
  asyncHandler(async (req, res) => {
    const { items, customer, payment = "cod", paymentRef = "" } = req.body;

    if (!PAY_METHODS.includes(payment)) throw httpError(400, "Invalid payment method");
    if (payment !== "cod" && String(paymentRef).trim().length < 6)
      throw httpError(400, "Enter the transaction ID of your payment");
    if (!Array.isArray(items) || items.length === 0) throw httpError(400, "Your cart is empty");
    const { name, phone, address, city } = customer || {};
    if (!name || !phone || !address || !city) throw httpError(400, "Please fill in all delivery details");
    if (!/^[0-9+\-\s]{10,15}$/.test(phone)) throw httpError(400, "Enter a valid phone number");

    // check the cart lines first
    const wanted = items.map((it) => {
      const qty = Math.floor(Number(it.qty));
      if (!it.product || !Number.isSafeInteger(qty) || qty < 1 || qty > 1000)
        throw httpError(400, "Invalid cart item");
      return { product: String(it.product), qty };
    });

    // ONE transaction: if any line fails, everything (stock too) is rolled back automatically
    const orderId = await sequelize.transaction(async (t) => {
      const priced = new Map(); // index -> product row after the stock update

      // lock rows in a fixed order (by id) so two orders at the same moment cannot deadlock
      const order = wanted.map((w, i) => ({ ...w, i })).sort((a, b) => a.product.localeCompare(b.product));

      for (const w of order) {
        // atomic: only decrement if enough stock remains
        const [count, rows] = isUuid(w.product)
          ? await Product.update(
              { stock: literal(`"stock" - ${w.qty}`), sold: literal(`"sold" + ${w.qty}`) },
              { where: { id: w.product, stock: { [Op.gte]: w.qty } }, returning: true, transaction: t }
            )
          : [0, []];
        if (!count) {
          const exists = isUuid(w.product) ? await Product.findByPk(w.product, { transaction: t }) : null;
          throw httpError(
            409,
            exists ? `Only ${exists.stock} left of "${exists.name}"` : "A product in your cart no longer exists"
          );
        }
        priced.set(w.i, rows[0]);
      }

      // price always comes from the database, never from the client
      const lines = wanted.map((w, i) => {
        const p = priced.get(i);
        return { productId: p.id, sku: p.sku, name: p.name, price: p.price, qty: w.qty, position: i };
      });
      const subtotal = lines.reduce((s, l) => s + l.price * l.qty, 0);
      const shipping = subtotal >= FREE_SHIPPING_OVER ? 0 : SHIPPING_FEE;

      const created = await Order.create(
        {
          orderNo: makeOrderNo(),
          userId: req.user ? req.user.id : null,
          customerName: name,
          customerPhone: phone,
          customerAddress: address,
          customerCity: city,
          customerNote: customer.note || "",
          subtotal,
          shipping,
          total: subtotal + shipping,
          payment,
          paymentRef: payment === "cod" ? "" : String(paymentRef).trim(),
          paymentStatus: payment === "cod" ? "unpaid" : "pending",
        },
        { transaction: t }
      );
      await OrderItem.bulkCreate(lines.map((l) => ({ ...l, orderId: created.id })), { transaction: t });
      return created.id;
    });

    res.status(201).json(await loadOrder(orderId));
  })
);

// GET /api/orders/track?orderNo=&phone=   (no login needed)
router.get(
  "/track",
  asyncHandler(async (req, res) => {
    res.json(await findByNoAndPhone(req.query.orderNo, req.query.phone));
  })
);

// PATCH /api/orders/claim  { orderNo, phone }  -> attach a guest order to the logged-in account
router.patch(
  "/claim",
  protect,
  asyncHandler(async (req, res) => {
    const order = await findByNoAndPhone(req.body.orderNo, req.body.phone);
    if (order.userId && order.userId !== req.user.id)
      throw httpError(403, "This order already belongs to another account");
    order.userId = req.user.id;
    await order.save();
    res.json(order);
  })
);

// GET /api/orders/mine
router.get(
  "/mine",
  protect,
  asyncHandler(async (req, res) => {
    const orders = await Order.findAll({
      where: { userId: req.user.id },
      include: WITH_ITEMS,
      order: [["createdAt", "DESC"], ITEM_ORDER],
    });
    res.json(orders);
  })
);

// ---------- admin ----------
router.get(
  "/stats",
  protect,
  adminOnly,
  asyncHandler(async (req, res) => {
    const [orders, revenue, products, lowStock] = await Promise.all([
      Order.count(),
      Order.sum("total", { where: { status: { [Op.ne]: "cancelled" } } }),
      Product.count(),
      Product.count({ where: { stock: { [Op.lte]: 5 } } }),
    ]);
    res.json({ orders, revenue: Number(revenue) || 0, products, lowStock });
  })
);

router.get(
  "/",
  protect,
  adminOnly,
  asyncHandler(async (req, res) => {
    // newest 100 orders: pick the ids first so the limit counts orders, not item rows
    const latest = await Order.findAll({ attributes: ["id"], order: [["createdAt", "DESC"]], limit: 100 });
    const orders = await Order.findAll({
      where: { id: latest.map((o) => o.id) },
      include: WITH_ITEMS,
      order: [["createdAt", "DESC"], ITEM_ORDER],
    });
    res.json(orders);
  })
);

router.patch(
  "/:id",
  protect,
  adminOnly,
  asyncHandler(async (req, res) => {
    if (!req.body.status) throw httpError(400, "Status is required");

    const order = isUuid(req.params.id) ? await loadOrder(req.params.id) : null;
    if (!order) throw httpError(404, "Order not found");
    if (order.status === "cancelled") throw httpError(400, "Cancelled orders cannot be changed");

    order.status = req.body.status;
    // admin verified the transfer by packing it; COD is paid on delivery
    if (["packed", "shipped", "delivered"].includes(order.status) && order.payment !== "cod")
      order.paymentStatus = "paid";
    if (order.status === "delivered") order.paymentStatus = "paid";

    await sequelize.transaction(async (t) => {
      await order.save({ transaction: t }); // also checks the status is one of the allowed values

      // cancelling puts the stock back on the shelf
      if (order.status === "cancelled") {
        for (const i of order.items) {
          if (!i.productId) continue;
          await Product.update(
            { stock: literal(`"stock" + ${Number(i.qty)}`), sold: literal(`GREATEST("sold" - ${Number(i.qty)}, 0)`) },
            { where: { id: i.productId }, transaction: t }
          );
        }
      }
    });

    res.json(order);
  })
);

module.exports = router;
