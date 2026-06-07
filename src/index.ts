import { sequelize } from "./model/conn.js";
import "./model/relation.js";
import express from "express";
import authRouter from "./router/auth.js";
import stationRouter from "./router/station.js";
import statsRouter from "./router/stats.js";
import consumptionRouter from "./router/consumption.js";
import adminRouter from "./router/admin.js";
import { errorMid } from "./middleware/errorMid.js";
import { graphqlAuthMid } from "./middleware/graphqlAuth.js";
import swaggerUi from "swagger-ui-express";
import yaml from "yamljs";
import { schema } from "./graphQLRoutes/resolver.js";
import { graphqlHTTP } from "express-graphql";
import type { Request } from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";

await sequelize.sync();

const app = express();
const __dirname = path.dirname(fileURLToPath(import.meta.url));

app.use(express.json());

app.use(
  "/graphql",
  graphqlAuthMid,
  graphqlHTTP((req) => ({
    schema,
    graphiql: true,
    context: { user: (req as unknown as Request).user },
  })),
);

const swaggerDocs = yaml.load(path.join(__dirname, "swagger", "swagger-conf.yml"));
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerDocs));

app.use("/auth", authRouter);
app.use("/stations", stationRouter);
app.use("/stats", statsRouter);
app.use("/consumptions", consumptionRouter);
app.use("/admin", adminRouter);

app.use(errorMid);

app.listen(3000, () => {
  console.log("API listening on http://localhost:3000");
  console.log("Swagger UI: http://localhost:3000/api-docs");
  console.log("GraphiQL: http://localhost:3000/graphql");
});
