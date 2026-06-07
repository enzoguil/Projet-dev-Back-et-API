import z from "zod";

export const ConsumptionCreateSchema = z.object({
  vehicleName: z.string().min(1, "vehicleName requis"),
  kilometers: z.number().positive("kilometers doit être > 0"),
  liters: z.number().positive("liters doit être > 0"),
  totalPrice: z.number().positive("totalPrice doit être > 0"),
  filledAt: z.coerce.date(),
});

