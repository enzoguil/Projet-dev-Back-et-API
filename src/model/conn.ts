import { Sequelize } from "sequelize";

const dbName = process.env.DB_NAME ?? "fuel";
const dbUser = process.env.DB_USER ?? "fuel";
const dbPassword = process.env.DB_PASSWORD ?? "fuel";
const dbHost = process.env.DB_HOST ?? "127.0.0.1";
const dbPort = Number(process.env.DB_PORT ?? "3306");

export const sequelize = new Sequelize(dbName, dbUser, dbPassword, {
  host: dbHost,
  port: dbPort,
  dialect: "mysql",
  logging: false,
  pool: {
    max: 10,
    min: 0,
    acquire: 30000,
    idle: 10000,
  },
  dialectOptions: {
    connectTimeout: 60000,
  },
});
