import { DataTypes, Model } from "sequelize";
import { sequelize } from "./conn.js";

export class Consumption extends Model {}

Consumption.init(
  {
    vehicleName: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    kilometers: {
      type: DataTypes.DOUBLE,
      allowNull: false,
    },
    liters: {
      type: DataTypes.DOUBLE,
      allowNull: false,
    },
    totalPrice: {
      type: DataTypes.DOUBLE,
      allowNull: false,
    },
    filledAt: {
      type: DataTypes.DATE,
      allowNull: false,
    },
  },
  {
    sequelize,
    modelName: "Consumption",
  },
);
