const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/db");

const CATEGORIES = ["Boards", "Sensors", "Desk", "Audio", "Carry"];

const Product = sequelize.define(
  "Product",
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    sku: { type: DataTypes.STRING, allowNull: false, unique: true },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
      set(v) {
        this.setDataValue("name", typeof v === "string" ? v.trim() : v);
      },
      validate: { notEmpty: { msg: "Product name is required" } },
    },
    slug: { type: DataTypes.STRING, allowNull: false, unique: true },
    tagline: { type: DataTypes.STRING, defaultValue: "" },
    description: { type: DataTypes.TEXT, defaultValue: "" },
    category: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: { isIn: { args: [CATEGORIES], msg: "Choose a valid category" } },
    },
    price: { type: DataTypes.INTEGER, allowNull: false, validate: { min: { args: [0], msg: "Price cannot be negative" } } },
    oldPrice: { type: DataTypes.INTEGER, defaultValue: 0 },
    stock: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      validate: { min: { args: [0], msg: "Stock cannot be negative" } },
    },
    image: { type: DataTypes.STRING, defaultValue: "" },
    accent: { type: DataTypes.STRING, defaultValue: "#ff5a1f" },
    specs: { type: DataTypes.JSONB, defaultValue: [] }, // [{ k, v }]
    tags: { type: DataTypes.ARRAY(DataTypes.TEXT), defaultValue: [] },
    featured: { type: DataTypes.BOOLEAN, defaultValue: false },
    rating: { type: DataTypes.FLOAT, defaultValue: 4.5, validate: { min: 0, max: 5 } },
    sold: { type: DataTypes.INTEGER, defaultValue: 0 },
  },
  { tableName: "products" },
);

// the React app reads product._id, so send it next to id
Product.prototype.toJSON = function () {
  const v = this.get({ plain: true });
  return { ...v, _id: v.id };
};

// fields an admin may set from the form (stops people overwriting id, sold, etc.)
Product.EDITABLE = [
  "sku", "name", "slug", "tagline", "description", "category", "price", "oldPrice",
  "stock", "image", "accent", "specs", "tags", "featured", "rating", "sold",
];
Product.CATEGORIES = CATEGORIES;

module.exports = Product;
