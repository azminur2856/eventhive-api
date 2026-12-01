import type { NextFunction, Request, Response } from "express";
import AppError from "../utils/AppError";
import { jwtHelpers } from "../utils/jwtHelpers";
import type { TRole } from "../types";

const verifyToken = (req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    throw new AppError(401, "Unauthorized: token not found");
  }

  const token = authHeader.replace("Bearer ", "");

  try {
    const decoded = jwtHelpers.verifyToken(token);
    req.user = { id: decoded.id, role: decoded.role };
  } catch {
    throw new AppError(401, "Unauthorized: invalid or expired token");
  }

  next();
};

const authorizedRoles = (...roles: TRole[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user || !roles.includes(req.user.role)) {
      throw new AppError(403, "Forbidden: you do not have permission");
    }

    next();
  };
};

export const authMiddleware = { verifyToken, authorizedRoles };
