import z from "zod";

export const NearbyStationsQuerySchema = z.object({
  ville: z.string().min(1, "ville requise"),
  distanceKm: z.coerce.number().positive().default(10),
});

export const DateRangeSchema = z.object({
  dateDebPeriode: z.coerce.date(),
  dateFinPeriode: z.coerce.date(),
});

export const StationDetailsSchema = DateRangeSchema.extend({
  idStation: z.string().min(1, "idStation requis"),
});
