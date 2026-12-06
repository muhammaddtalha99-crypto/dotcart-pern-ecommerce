const { DataTypes } = require("sequelize");
const bcrypt = require("bcryptjs");
const { sequelize } = require("../config/db");

const User = sequelize.define(
  "User",
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
      set(v) {
        this.setDataValue("name", typeof v === "string" ? v.trim() : v);
      },
      validate: { len: { args: [2, 100], msg: "Name must be at least 2 characters" } },
    },
    email: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
      set(v) {
        this.setDataValue("email", typeof v === "string" ? v.trim().toLowerCase() : v);
      },
      validate: { isEmail: { msg: "Enter a valid email" } },
    },
    password: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: { len: { args: [8, 200], msg: "Password must be at least 8 characters" } },
    },
    role: {
      type: DataTypes.STRING,
      defaultValue: "user",
      validate: { isIn: [["user", "admin"]] },
    },
  },
  {
    tableName: "users",
    // the password hash is never selected unless we ask for it (scope "withPassword")
    defaultScope: { attributes: { exclude: ["password"] } },
    scopes: { withPassword: { attributes: { include: ["password"] } } },
  },
);

// hash the password whenever it is new or changed (validation already ran on the plain text)
User.beforeSave(async (user) => {
  if (user.changed("password")) user.password = await bcrypt.hash(user.password, 10);
});

User.prototype.matchPassword = function (plain) {
  return bcrypt.compare(plain, this.password);
};

User.prototype.toJSON = function () {
  const { password, ...v } = this.get({ plain: true });
  return { ...v, _id: v.id };
};

module.exports = User;
