import type { Consumption } from "../../model/consumption.js";

export function buildConsumptionStats(entries: Consumption[]) {
  const totalKm = entries.reduce((acc, entry) => acc + Number(entry.get("kilometers")), 0);
  const totalLiters = entries.reduce((acc, entry) => acc + Number(entry.get("liters")), 0);
  const totalPrice = entries.reduce((acc, entry) => acc + Number(entry.get("totalPrice")), 0);

  return {
    count: entries.length,
    totalKm,
    totalLiters,
    totalPrice,
    litersPer100Km: totalKm > 0 ? (totalLiters / totalKm) * 100 : 0,
    averagePricePerLiter: totalLiters > 0 ? totalPrice / totalLiters : 0,
    entries,
  };
}
