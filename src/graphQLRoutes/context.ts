import { GraphQLError } from "graphql";

export type GraphQLContext = {
  user?: {
    id: number;
    role: string;
  };
};

export function requireGraphUser(context: GraphQLContext) {
  if (!context.user) {
    throw new GraphQLError("authentification requise");
  }
  return context.user;
}

export function requireGraphAdmin(context: GraphQLContext) {
  const user = requireGraphUser(context);
  if (user.role !== "admin") {
    throw new GraphQLError("droits insuffisants");
  }
  return user;
}
