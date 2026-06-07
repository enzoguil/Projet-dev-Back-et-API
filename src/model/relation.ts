import { Consumption } from "./consumption.js";
import { FuelPrice } from "./fuelPrice.js";
import { Station } from "./station.js";
import { User } from "./user.js";

Station.hasMany(FuelPrice, {
  foreignKey: {
    name: "StationId",
    allowNull: false,
  },
  onDelete: "CASCADE",
});
FuelPrice.belongsTo(Station, {
  foreignKey: {
    name: "StationId",
    allowNull: false,
  },
});

User.hasMany(Consumption, {
  onDelete: "CASCADE",
});
Consumption.belongsTo(User);