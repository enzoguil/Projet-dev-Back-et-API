import type { Model } from "sequelize";

type FindOneOptions = {
  where?: Record<string, unknown>;
};

type FindAllOptions = {
  where?: Record<string, unknown>;
  order?: unknown[];
  include?: unknown[];
};

export type StationServiceDeps = {
  cityFindOne: (options: FindOneOptions) => Promise<Model | null>;
  stationFindAll: (options?: FindAllOptions) => Promise<Model[]>;
  stationFindOne: (options: FindOneOptions) => Promise<Model | null>;
  fuelPriceFindAll: (options: FindAllOptions) => Promise<Model[]>;
};

export function createModelStub(values: Record<string, unknown>): Model {
  return {
    get(key: string) {
      return values[key];
    },
  } as Model;
}
