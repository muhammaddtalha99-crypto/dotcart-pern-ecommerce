const { Sequelize } = require("sequelize");

const sequelize = new Sequelize(process.env.DATABASE_URL, {
  dialect: "postgres",
  logging: false,
  dialectOptions:
    process.env.DB_SSL === "true"
      ? { ssl: { require: true, rejectUnauthorized: false } } // for hosted databases
      : {},
});

async function connectDB() {
  try {
    if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is missing in .env");
    require("../models"); // load the models and their relations
    await sequelize.authenticate();
    await sequelize.sync(); // creates the tables the first time
    console.log("PostgreSQL connected");
  } catch (err) {
    console.error("PostgreSQL connection failed:", err.message);
    process.exit(1);
  }
}

module.exports = connectDB;
module.exports.sequelize = sequelize;
