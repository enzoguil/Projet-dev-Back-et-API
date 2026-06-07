import {
  GraphQLFloat,
  GraphQLInt,
  GraphQLList,
  GraphQLObjectType,
  GraphQLString,
} from "graphql";
import { Op } from "sequelize";
import { FuelPrice } from "../model/fuelPrice.js";

export const FuelPriceType: GraphQLObjectType = new GraphQLObjectType({
  name: "FuelPrice",
  fields: {
    id: { type: GraphQLInt },
    fuelType: { type: GraphQLString },
    price: { type: GraphQLFloat },
    measuredAt: { type: GraphQLString },
    StationId: { type: GraphQLInt },
  },
});

export async function resolveFuelPrices(
  stationId: number,
  args: { dateDebPeriode?: string; dateFinPeriode?: string; fuelType?: string },
) {
  const where: Record<string, unknown> = { StationId: stationId };
  if (args.fuelType) {
    where.fuelType = args.fuelType;
  }
  if (args.dateDebPeriode && args.dateFinPeriode) {
    where.measuredAt = {
      [Op.between]: [new Date(args.dateDebPeriode), new Date(args.dateFinPeriode)],
    };
  }
  return FuelPrice.findAll({ where, order: [["measuredAt", "ASC"]] });
}
