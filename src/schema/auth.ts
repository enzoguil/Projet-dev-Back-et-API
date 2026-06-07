import z from "zod";

export const RegisterSchema = z.object({
  email: z.email("email invalide"),
  password: z.string().min(6, "mot de passe trop court"),
});

export const LoginSchema = z.object({
  email: z.email("email invalide"),
  password: z.string().min(1, "mot de passe requis"),
});
