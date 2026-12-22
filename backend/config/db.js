const { Sequelize } = require("sequelize");

const sequelize = new Sequelize(process.env.DATABASE_URL, {
  dialect: "postgres",
  dialectModule: require("pg"),
  logging: false,
  dialectOptions: !/localhost|127\.0\.0\.1/.test(process.env.DATABASE_URL || "")
    ? { ssl: { require: true, rejectUnauthorized: false } }
    : {},
});

let pending = null;

function connectDB() {
  if (!pending) {
    pending = (async () => {
      require("../models");
      await sequelize.authenticate();
      await sequelize.sync();
    })().catch((err) => {
      pending = null;
      throw err;
    });
  }
  return pending;
}

module.exports = connectDB;
module.exports.sequelize = sequelize;