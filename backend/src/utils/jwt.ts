import jwt from "jsonwebtoken";
import { env } from "../config/env";

export function generateToken(payload: { userId: string; role: string }) {
  return jwt.sign(payload, env.jwtSecret, { expiresIn: env.jwtExpiresIn });
}

export function verifyToken(token: string) {
  return jwt.verify(token, env.jwtSecret) as { userId: string; role: string };
}
