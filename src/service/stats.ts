import { Op } from "sequelize";
import { DateRangeSchema } from "../schema/query.js";
import { FuelPrice } from "../model/fuelPrice.js";
import { Station } from "../model/station.js";
import { aggregatePrices } from "../shared/utils/prices.js";

export { aggregatePrices } from "../shared/utils/prices.js";

export async function getAggregatedPriceStats(rawQuery: unknown) {
  const input = DateRangeSchema.parse(rawQuery);
  const prices = await FuelPrice.findAll({
    where: {
      measuredAt: {
        [Op.between]: [input.dateDebPeriode, input.dateFinPeriode],
      },
    },
    include: [Station],
  });

  const nationalByFuel = new Map<string, number[]>();
  const departmentByFuel = new Map<string, Map<string, number[]>>();

  for (const price of prices) {
    const fuelType = String(price.get("fuelType"));
    const value = Number(price.get("price"));
    const station = price.get("Station") as Station;
    const departmentCode = String(station?.get("departmentCode") ?? "NA");

    const nationalValues = nationalByFuel.get(fuelType) ?? [];
    nationalValues.push(value);
    nationalByFuel.set(fuelType, nationalValues);

    const departmentMap = departmentByFuel.get(departmentCode) ?? new Map<string, number[]>();
    const departmentValues = departmentMap.get(fuelType) ?? [];
    departmentValues.push(value);
    departmentMap.set(fuelType, departmentValues);
    departmentByFuel.set(departmentCode, departmentMap);
  }

  return {
    national: Array.from(nationalByFuel.entries()).map(([fuelType, values]) => ({
      fuelType,
      ...aggregatePrices(values),
    })),
    department: Array.from(departmentByFuel.entries()).map(([departmentCode, fuelMap]) => ({
      departmentCode,
      fuels: Array.from(fuelMap.entries()).map(([fuelType, values]) => ({
        fuelType,
        ...aggregatePrices(values),
      })),
    })),
  };
}
