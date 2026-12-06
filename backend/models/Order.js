const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/db");

const required = (msg) => ({ notEmpty: { msg } });

const Order = sequelize.define(
  "Order",
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    orderNo: { type: DataTypes.STRING, allowNull: false, unique: true },
    // userId is added by the relation in models/index.js (null for guest orders)
    customerName: { type: DataTypes.STRING, allowNull: false, validate: required("Name is required") },
    customerPhone: { type: DataTypes.STRING, allowNull: false, validate: required("Phone is required") },
    customerAddress: { type: DataTypes.TEXT, allowNull: false, validate: required("Address is required") },
    customerCity: { type: DataTypes.STRING, allowNull: false, validate: required("City is required") },
    customerNote: { type: DataTypes.TEXT, defaultValue: "" },
    payment: {
      type: DataTypes.STRING,
      defaultValue: "cod",
      validate: { isIn: [["cod", "easypaisa", "jazzcash", "bank"]] },
    },
    paymentRef: { type: DataTypes.STRING, defaultValue: "" },
    paymentStatus: {
      type: DataTypes.STRING,
      defaultValue: "unpaid",
      validate: { isIn: [["unpaid", "pending", "paid"]] },
    },
    subtotal: DataTypes.INTEGER,
    shipping: DataTypes.INTEGER,
    total: DataTypes.INTEGER,
    status: {
      type: DataTypes.STRING,
      defaultValue: "placed",
      validate: {
        isIn: {
          args: [["placed", "packed", "shipped", "delivered", "cancelled"]],
          msg: "Invalid order status",
        },
      },
    },
  },
  { tableName: "orders" },
);

const OrderItem = sequelize.define(
  "OrderItem",
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    // orderId and productId are added by the relations in models/index.js
    position: { type: DataTypes.INTEGER, defaultValue: 0 }, // keeps the cart order
    sku: DataTypes.STRING,
    name: DataTypes.STRING,
    price: DataTypes.INTEGER, // price at the time of the order
    qty: DataTypes.INTEGER,
  },
  { tableName: "order_items" },
);

// same JSON shape the React app already expects
Order.prototype.toJSON = function () {
  const v = this.get({ plain: true });
  const {
    customerName, customerPhone, customerAddress, customerCity, customerNote,
    userId, items = [], ...rest
  } = v;
  return {
    ...rest,
    _id: v.id,
    user: userId || null,
    items: items.map((i) => ({ product: i.productId, sku: i.sku, name: i.name, price: i.price, qty: i.qty })),
    customer: { name: customerName, phone: customerPhone, address: customerAddress, city: customerCity, note: customerNote },
  };
};

module.exports = { Order, OrderItem };
