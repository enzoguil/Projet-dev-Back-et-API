import {
  GraphQLFloat,
  GraphQLInt,
  GraphQLList,
  GraphQLNonNull,
  GraphQLObjectType,
  GraphQLSchema,
  GraphQLString,
} from "graphql";
import { Op } from "sequelize";
import { City } from "../model/city.js";
import { Station } from "../model/station.js";
import { FuelPrice } from "../model/fuelPrice.js";
import { Consumption } from "../model/consumption.js";
import { User } from "../model/user.js";
import { CityType } from "../graphQlType/cityType.js";
import { StationType } from "../graphQlType/stationType.js";
import { FuelPriceType, resolveFuelPrices } from "../graphQlType/fuelPriceType.js";
import {
  AggregatedPriceStatsType,
  ConsumptionType,
  NearbyStationType,
  UserType,
} from "../graphQlType/extraTypes.js";
import { findNearbyStations } from "../service/station.js";
import { getAggregatedPriceStats } from "../service/stats.js";
import { createConsumption } from "../service/consumption.js";
import { type GraphQLContext, requireGraphAdmin, requireGraphUser } from "./context.js";

export const RootQuery = new GraphQLObjectType({
  name: "RootQueryType",
  fields: {
    cities: {
      type: new GraphQLList(CityType),
      args: {
        departmentCode: { type: GraphQLString },
        name: { type: GraphQLString },
      },
      resolve(_parent, args) {
        const where: Record<string, unknown> = {};
        if (args.departmentCode) {
          where.departmentCode = args.departmentCode;
        }
        if (args.name) {
          where.name = { [Op.like]: `%${args.name}%` };
        }
        return City.findAll({ where, limit: 100 });
      },
    },
    cityById: {
      type: CityType,
      args: { id: { type: new GraphQLNonNull(GraphQLInt) } },
      resolve(_parent, args) {
        return City.findByPk(args.id);
      },
    },
    stations: {
      type: new GraphQLList(StationType),
      args: {
        cityName: { type: GraphQLString },
        departmentCode: { type: GraphQLString },
      },
      resolve(_parent, args) {
        const where: Record<string, unknown> = {};
        if (args.cityName) {
          where.cityName = { [Op.like]: `%${args.cityName}%` };
        }
        if (args.departmentCode) {
          where.departmentCode = args.departmentCode;
        }
        return Station.findAll({ where, limit: 200 });
      },
    },
    stationById: {
      type: StationType,
      args: { id: { type: new GraphQLNonNull(GraphQLInt) } },
      resolve(_parent, args) {
        return Station.findByPk(args.id);
      },
    },
    stationByExternalId: {
      type: StationType,
      args: { stationId: { type: new GraphQLNonNull(GraphQLString) } },
      resolve(_parent, args) {
        return Station.findOne({ where: { stationId: args.stationId } });
      },
    },
    nearbyStations: {
      type: new GraphQLList(NearbyStationType),
      args: {
        ville: { type: new GraphQLNonNull(GraphQLString) },
        distanceKm: { type: GraphQLFloat },
      },
      async resolve(_parent, args) {
        return findNearbyStations({
          ville: args.ville,
          distanceKm: args.distanceKm ?? 10,
        });
      },
    },
    fuelPrices: {
      type: new GraphQLList(FuelPriceType),
      args: {
        stationId: { type: GraphQLInt },
        fuelType: { type: GraphQLString },
        dateDebPeriode: { type: GraphQLString },
        dateFinPeriode: { type: GraphQLString },
      },
      async resolve(_parent, args) {
        if (args.stationId) {
          return resolveFuelPrices(args.stationId, args);
        }

        const where: Record<string, unknown> = {};
        if (args.fuelType) {
          where.fuelType = args.fuelType;
        }
        if (args.dateDebPeriode && args.dateFinPeriode) {
          where.measuredAt = {
            [Op.between]: [new Date(args.dateDebPeriode), new Date(args.dateFinPeriode)],
          };
        }
        return FuelPrice.findAll({ where, limit: 500, order: [["measuredAt", "DESC"]] });
      },
    },
    priceStats: {
      type: AggregatedPriceStatsType,
      args: {
        dateDebPeriode: { type: new GraphQLNonNull(GraphQLString) },
        dateFinPeriode: { type: new GraphQLNonNull(GraphQLString) },
      },
      resolve(_parent, args) {
        return getAggregatedPriceStats(args);
      },
    },
    myConsumptions: {
      type: new GraphQLList(ConsumptionType),
      resolve(_parent, _args, context: GraphQLContext) {
        const user = requireGraphUser(context);
        return Consumption.findAll({
          where: { UserId: user.id },
          order: [["filledAt", "DESC"]],
        });
      },
    },
    allConsumptions: {
      type: new GraphQLList(ConsumptionType),
      resolve(_parent, _args, context: GraphQLContext) {
        requireGraphAdmin(context);
        return Consumption.findAll({ order: [["filledAt", "DESC"]] });
      },
    },
    users: {
      type: new GraphQLList(UserType),
      resolve(_parent, _args, context: GraphQLContext) {
        requireGraphAdmin(context);
        return User.findAll({ attributes: ["id", "email", "role"] });
      },
    },
  },
});

export const RootMutation = new GraphQLObjectType({
  name: "RootMutationType",
  fields: {
    createConsumption: {
      type: ConsumptionType,
      args: {
        vehicleName: { type: new GraphQLNonNull(GraphQLString) },
        kilometers: { type: new GraphQLNonNull(GraphQLFloat) },
        liters: { type: new GraphQLNonNull(GraphQLFloat) },
        totalPrice: { type: new GraphQLNonNull(GraphQLFloat) },
        filledAt: { type: new GraphQLNonNull(GraphQLString) },
      },
      async resolve(_parent, args, context: GraphQLContext) {
        const user = requireGraphUser(context);
        return createConsumption(args, user.id);
      },
    },
  },
});

export const schema = new GraphQLSchema({
  query: RootQuery,
  mutation: RootMutation,
});
