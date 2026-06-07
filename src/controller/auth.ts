import type { Request, Response } from "express";
import jwt from "jsonwebtoken";
import { LoginSchema, RegisterSchema } from "../schema/auth.js";
import { User } from "../model/user.js";
import { HttpError } from "../shared/utils/HttpError.js";
import { JWT_SECRET } from "../shared/constants.js";
import { hashPassword, verify } from "../shared/utils/passs-crypt.js";

export async function register(req: Request, res: Response) {
  const input = RegisterSchema.parse(req.body);
  const existing = await User.findOne({ where: { email: input.email } });

  if (existing) {
    throw new HttpError(409, "email déjà utilisé");
  }

  const userCount = await User.count();
  const user = await User.create({
    email: input.email,
    password: await hashPassword(input.password),
    role: userCount === 0 ? "admin" : "user",
  });

  res.status(201).json({ id: user.get("id"), email: user.get("email") });
}

export async function login(req: Request, res: Response) {
  const input = LoginSchema.parse(req.body);
  const user = await User.findOne({ where: { email: input.email } });
  if (!user) {
    throw new HttpError(401, "identifiants invalides");
  }

  const isValid = await verify(input.password, String(user.get("password")));
  if (!isValid) {
    throw new HttpError(401, "identifiants invalides");
  }

  const token = jwt.sign(
    { role: user.get("role") },
    JWT_SECRET,
    { subject: String(user.get("id")), expiresIn: "12h" },
  );

  res.status(200).json({ token });
}
