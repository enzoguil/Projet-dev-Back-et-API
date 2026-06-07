import { GraphQLFloat, GraphQLInt, GraphQLList, GraphQLObjectType, GraphQLString } from "graphql";
import { StationType } from "./stationType.js";

export const ConsumptionType = new GraphQLObjectType({
  name: "Consumption",
  fields: {
    id: { type: GraphQLInt },
    vehicleName: { type: GraphQLString },
    kilometers: { type: GraphQLFloat },
    liters: { type: GraphQLFloat },
    totalPrice: { type: GraphQLFloat },
    filledAt: { type: GraphQLString },
    UserId: { type: GraphQLInt },
  },
});

export const UserType = new GraphQLObjectType({
  name: "User",
  fields: {
    id: { type: GraphQLInt },
    email: { type: GraphQLString },
    role: { type: GraphQLString },
  },
});

export const PriceStatsType = new GraphQLObjectType({
  name: "PriceStats",
  fields: {
    fuelType: { type: GraphQLString },
    min: { type: GraphQLFloat },
    max: { type: GraphQLFloat },
    average: { type: GraphQLFloat },
    fluctuation: { type: GraphQLFloat },
  },
});

export const DepartmentPriceStatsType = new GraphQLObjectType({
  name: "DepartmentPriceStats",
  fields: {
    departmentCode: { type: GraphQLString },
    fuels: { type: new GraphQLList(PriceStatsType) },
  },
});

export const AggregatedPriceStatsType = new GraphQLObjectType({
  name: "AggregatedPriceStats",
  fields: {
    national: { type: new GraphQLList(PriceStatsType) },
    department: { type: new GraphQLList(DepartmentPriceStatsType) },
  },
});

export const NearbyStationType = new GraphQLObjectType({
  name: "NearbyStation",
  fields: {
    distanceKm: { type: GraphQLFloat },
    station: { type: StationType },
  },
});
