import test from "node:test";
import assert from "node:assert/strict";
import { distanceKm } from "../../shared/utils/geo.js";
import { aggregatePrices, buildFluctuation } from "../../shared/utils/prices.js";
import { buildConsumptionStats } from "../../shared/utils/consumption.js";

test("distanceKm calcule une distance nulle pour deux points identiques", () => {
  assert.equal(distanceKm(48.8566, 2.3522, 48.8566, 2.3522), 0);
});

test("buildFluctuation retourne min max moyenne et variation", () => {
  assert.deepEqual(buildFluctuation([1.8, 1.95, 1.85]), {
    min: 1.8,
    max: 1.95,
    variation: 0.1499999999999999,
    average: 1.8666666666666665,
  });
});

test("aggregatePrices retourne les statistiques attendues", () => {
  assert.deepEqual(aggregatePrices([1.7, 1.9, 2.0]), {
    min: 1.7,
    max: 2,
    average: 1.8666666666666665,
    fluctuation: 0.30000000000000004,
  });
});

test("buildConsumptionStats calcule les indicateurs de consommation", () => {
  const entries = [
    {
      get(key: string) {
        return {
          kilometers: 500,
          liters: 30,
          totalPrice: 54,
        }[key];
      },
    },
    {
      get(key: string) {
        return {
          kilometers: 250,
          liters: 15,
          totalPrice: 28.5,
        }[key];
      },
    },
  ] as never[];

  const stats = buildConsumptionStats(entries);

  assert.equal(stats.count, 2);
  assert.equal(stats.totalKm, 750);
  assert.equal(stats.totalLiters, 45);
  assert.equal(stats.totalPrice, 82.5);
  assert.equal(stats.litersPer100Km, 6);
  assert.equal(stats.averagePricePerLiter, 82.5 / 45);
});
