import { Op } from "sequelize";
import { ConsumptionCreateSchema } from "../schema/consumption.js";
import { DateRangeSchema } from "../schema/query.js";
import { Consumption } from "../model/consumption.js";
import { buildConsumptionStats } from "../shared/utils/consumption.js";

export { buildConsumptionStats } from "../shared/utils/consumption.js";

export async function createConsumption(rawBody: unknown, userId?: number) {
  const input = ConsumptionCreateSchema.parse(rawBody);
  return Consumption.create({
    ...input,
    UserId: userId,
  });
}

export async function listUserConsumptions(userId?: number) {
  return Consumption.findAll({
    where: { UserId: userId },
    order: [["filledAt", "DESC"]],
  });
}

export async function getUserConsumptionStats(rawQuery: unknown, userId?: number) {
  let where: Record<string, unknown> = { UserId: userId };

  const query = rawQuery as Record<string, unknown>;
  if (query.dateDebPeriode && query.dateFinPeriode) {
    const range = DateRangeSchema.parse(rawQuery);
    where = {
      ...where,
      filledAt: {
        [Op.between]: [range.dateDebPeriode, range.dateFinPeriode],
      },
    };
  }

  const entries = await Consumption.findAll({ where, order: [["filledAt", "ASC"]] });
  return buildConsumptionStats(entries);
}
