import { Sequelize } from "sequelize";

if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is required");
export const sequelize = new Sequelize(process.env.DATABASE_URL, {
  dialect: "postgres",
  logging: false,
  dialectModule: require("pg"),
  dialectOptions:
    process.env.DB_SSL === "true"
      ? { ssl: { require: true, rejectUnauthorized: false } }
      : {},
  pool: { max: 10, min: 0, acquire: 30000, idle: 10000 },
});
