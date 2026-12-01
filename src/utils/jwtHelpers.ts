import jwt, { type JwtPayload } from "jsonwebtoken";
import config from "../config/env";
import type { TAuthUser } from "../types";

const generateToken = (payload: TAuthUser) => {
  return jwt.sign(payload, config.jwt_secret, {
    expiresIn: config.jwt_expires_in,
  });
};

const verifyToken = (token: string) => {
  return jwt.verify(token, config.jwt_secret) as JwtPayload;
};

export const jwtHelpers = { generateToken, verifyToken };
