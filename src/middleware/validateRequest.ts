import type { NextFunction, Request, Response } from "express";
import type { ZodType } from "zod";
import AppError from "../utils/AppError";
import type { TErrorDetail } from "../types";

type TSchemas = {
  body?: ZodType;
  params?: ZodType;
  query?: ZodType;
};

const validateRequest = (schemas: TSchemas) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const errors: TErrorDetail[] = [];

    if (schemas.params) {
      const result = schemas.params.safeParse(req.params);
      if (!result.success) {
        result.error.issues.forEach((issue) => {
          errors.push({ field: issue.path.join(".") || "params", message: issue.message });
        });
      }
    }

    if (schemas.query) {
      const result = schemas.query.safeParse(req.query);
      if (!result.success) {
        result.error.issues.forEach((issue) => {
          errors.push({ field: issue.path.join(".") || "query", message: issue.message });
        });
      }
    }

    if (schemas.body) {
      const result = schemas.body.safeParse(req.body || {});
      if (!result.success) {
        result.error.issues.forEach((issue) => {
          errors.push({ field: issue.path.join(".") || "body", message: issue.message });
        });
      } else {
        req.body = result.data;
      }
    }

    if (errors.length > 0) {
      throw new AppError(400, "Validation Error", errors);
    }

    next();
  };
};

export default validateRequest;
