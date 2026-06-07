import { DataTypes, Model } from "sequelize";
import { sequelize } from "./conn.js";
import { Station } from "./station.js";

export class FuelPrice extends Model {}

FuelPrice.init(
  {
    fuelType: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    price: {
      type: DataTypes.DECIMAL(8, 3),
      allowNull: false,
    },
    measuredAt: {
      type: DataTypes.DATE,
      allowNull: false,
    },
    StationId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: Station,
        key: "id",
      },
    },
  },
  {
    sequelize,
    modelName: "FuelPrice",
    indexes: [
      {
        unique: true,
        fields: ["StationId", "fuelType", "measuredAt"],
      },
      {
        fields: ["fuelType", "measuredAt"],
      },
    ],
  },
);
