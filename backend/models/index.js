// loads every model and sets up the relations between them
const User = require("./User");
const Product = require("./Product");
const { Order, OrderItem } = require("./Order");

User.hasMany(Order, { foreignKey: { name: "userId", allowNull: true }, onDelete: "SET NULL" });
Order.belongsTo(User, { foreignKey: "userId" });

Order.hasMany(OrderItem, { as: "items", foreignKey: { name: "orderId", allowNull: false }, onDelete: "CASCADE" });
OrderItem.belongsTo(Order, { foreignKey: "orderId" });

Product.hasMany(OrderItem, { foreignKey: { name: "productId", allowNull: true }, onDelete: "SET NULL" });
OrderItem.belongsTo(Product, { foreignKey: "productId" });

module.exports = { User, Product, Order, OrderItem };
