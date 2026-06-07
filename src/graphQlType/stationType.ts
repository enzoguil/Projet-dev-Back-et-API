import {
  GraphQLFloat,
  GraphQLInt,
  GraphQLList,
  GraphQLObjectType,
  GraphQLString,
} from "graphql";
import { FuelPriceType, resolveFuelPrices } from "./fuelPriceType.js";

export const StationType = new GraphQLObjectType({
  name: "Station",
  fields: () => ({
    id: { type: GraphQLInt },
    stationId: { type: GraphQLString },
    name: { type: GraphQLString },
    address: { type: GraphQLString },
    cityName: { type: GraphQLString },
    postalCode: { type: GraphQLString },
    latitude: { type: GraphQLFloat },
    longitude: { type: GraphQLFloat },
    departmentCode: { type: GraphQLString },
    fuelPrices: {
      type: new GraphQLList(FuelPriceType),
      args: {
        dateDebPeriode: { type: GraphQLString },
        dateFinPeriode: { type: GraphQLString },
        fuelType: { type: GraphQLString },
      },
      resolve(station, args) {
        return resolveFuelPrices(station.get("id") as number, args);
      },
    },
  }),
});
