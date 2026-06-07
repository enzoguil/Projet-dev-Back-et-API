import { Op } from "sequelize";
import { NearbyStationsQuerySchema, StationDetailsSchema } from "../schema/query.js";
import { City } from "../model/city.js";
import { Station } from "../model/station.js";
import { FuelPrice } from "../model/fuelPrice.js";
import { HttpError } from "../shared/utils/HttpError.js";
import { distanceKm } from "../shared/utils/geo.js";
import { buildFluctuation } from "../shared/utils/prices.js";
import type { StationServiceDeps } from "./station.deps.js";

export { distanceKm } from "../shared/utils/geo.js";
export { buildFluctuation } from "../shared/utils/prices.js";

export const defaultStationDeps: StationServiceDeps = {
  cityFindOne: (options) => City.findOne(options as never),
  stationFindAll: (options) => Station.findAll(options as never),
  stationFindOne: (options) => Station.findOne(options as never),
  fuelPriceFindAll: (options) => FuelPrice.findAll(options as never),
};

export async function findNearbyStations(
  rawQuery: unknown,
  deps: StationServiceDeps = defaultStationDeps,
) {
  const query = NearbyStationsQuerySchema.parse(rawQuery);
  const city = await deps.cityFindOne({
    where: { name: { [Op.like]: `%${query.ville}%` } },
  });

  if (!city) {
    throw new HttpError(404, "ville introuvable");
  }

  const stations = await deps.stationFindAll();

  return stations
    .map((station) => {
      const currentDistanceKm = distanceKm(
        Number(city.get("latitude")),
        Number(city.get("longitude")),
        Number(station.get("latitude")),
        Number(station.get("longitude")),
      );

      return {
        station,
        distanceKm: currentDistanceKm,
      };
    })
    .filter((entry) => entry.distanceKm <= query.distanceKm)
    .sort((left, right) => left.distanceKm - right.distanceKm);
}

export async function findStationDetails(
  rawQuery: unknown,
  deps: StationServiceDeps = defaultStationDeps,
) {
  const input = StationDetailsSchema.parse(rawQuery);
  const station = await deps.stationFindOne({ where: { stationId: input.idStation } });

  if (!station) {
    throw new HttpError(404, "station introuvable");
  }

  const prices = await deps.fuelPriceFindAll({
    where: {
      StationId: station.get("id"),
      measuredAt: {
        [Op.between]: [input.dateDebPeriode, input.dateFinPeriode],
      },
    },
    order: [["measuredAt", "ASC"]],
  });

  const grouped = new Map<string, number[]>();
  for (const price of prices) {
    const fuelType = String(price.get("fuelType"));
    const value = Number(price.get("price"));
    const values = grouped.get(fuelType) ?? [];
    values.push(value);
    grouped.set(fuelType, values);
  }

  const fluctuation = Array.from(grouped.entries()).map(([fuelType, values]) => ({
    fuelType,
    ...buildFluctuation(values),
  }));

  return { station, fluctuation, prices };
}
