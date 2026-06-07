import test from "node:test";
import assert from "node:assert/strict";
import { findNearbyStations, findStationDetails } from "../../service/station.js";
import { createModelStub, type StationServiceDeps } from "../../service/station.deps.js";
import { HttpError } from "../../shared/utils/HttpError.js";

const paris = createModelStub({
  latitude: 48.8566,
  longitude: 2.3522,
});

const stationProche = createModelStub({
  id: 1,
  stationId: "1001",
  latitude: 48.8600,
  longitude: 2.3500,
  cityName: "Paris",
});

const stationLoin = createModelStub({
  id: 2,
  stationId: "1002",
  latitude: 43.2965,
  longitude: 5.3698,
  cityName: "Marseille",
});

test("findNearbyStations retourne les stations dans le rayon avec modèles mockés", async () => {
  const deps: StationServiceDeps = {
    cityFindOne: async () => paris,
    stationFindAll: async () => [stationProche, stationLoin],
    stationFindOne: async () => null,
    fuelPriceFindAll: async () => [],
  };

  const results = await findNearbyStations({ ville: "Paris", distanceKm: 50 }, deps);

  assert.equal(results.length, 1);
  assert.equal(results[0]?.station.get("stationId"), "1001");
  assert.ok(Number(results[0]?.distanceKm) < 50);
});

test("findNearbyStations lève une 404 si la ville est introuvable", async () => {
  const deps: StationServiceDeps = {
    cityFindOne: async () => null,
    stationFindAll: async () => [],
    stationFindOne: async () => null,
    fuelPriceFindAll: async () => [],
  };

  await assert.rejects(
    () => findNearbyStations({ ville: "Inconnue" }, deps),
    (error: unknown) => error instanceof HttpError && error.code === 404,
  );
});

test("findStationDetails agrège les fluctuations par carburant avec modèles mockés", async () => {
  const station = createModelStub({ id: 10, stationId: "75001", cityName: "Paris" });
  const deps: StationServiceDeps = {
    cityFindOne: async () => null,
    stationFindAll: async () => [],
    stationFindOne: async () => station,
    fuelPriceFindAll: async () => [
      createModelStub({ fuelType: "Gazole", price: 1.80, measuredAt: new Date("2026-01-01") }),
      createModelStub({ fuelType: "Gazole", price: 1.95, measuredAt: new Date("2026-01-15") }),
      createModelStub({ fuelType: "SP95", price: 1.70, measuredAt: new Date("2026-01-10") }),
    ],
  };

  const details = await findStationDetails(
    {
      idStation: "75001",
      dateDebPeriode: "2026-01-01T00:00:00.000Z",
      dateFinPeriode: "2026-12-31T23:59:59.999Z",
    },
    deps,
  );

  assert.equal(details.station.get("stationId"), "75001");
  assert.equal(details.prices.length, 3);
  assert.equal(details.fluctuation.length, 2);

  const gazole = details.fluctuation.find((entry) => entry.fuelType === "Gazole");
  assert.equal(gazole?.min, 1.8);
  assert.equal(gazole?.max, 1.95);
  assert.equal(gazole?.variation, 0.1499999999999999);
});

test("findStationDetails lève une 404 si la station est introuvable", async () => {
  const deps: StationServiceDeps = {
    cityFindOne: async () => null,
    stationFindAll: async () => [],
    stationFindOne: async () => null,
    fuelPriceFindAll: async () => [],
  };

  await assert.rejects(
    () =>
      findStationDetails(
        {
          idStation: "99999",
          dateDebPeriode: "2026-01-01T00:00:00.000Z",
          dateFinPeriode: "2026-12-31T23:59:59.999Z",
        },
        deps,
      ),
    (error: unknown) => error instanceof HttpError && error.code === 404,
  );
});
