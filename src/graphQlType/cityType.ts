import { GraphQLFloat, GraphQLInt, GraphQLObjectType, GraphQLString } from "graphql";

export const CityType = new GraphQLObjectType({
  name: "City",
  fields: {
    id: { type: GraphQLInt },
    inseeCode: { type: GraphQLString },
    name: { type: GraphQLString },
    postalCode: { type: GraphQLString },
    latitude: { type: GraphQLFloat },
    longitude: { type: GraphQLFloat },
    departmentCode: { type: GraphQLString },
  },
});
