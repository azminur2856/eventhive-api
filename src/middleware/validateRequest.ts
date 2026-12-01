import type { NextFunction, Request, Response } from "express";
import type { ZodError, ZodType } from "zod";
import AppError from "../utils/AppError";
import type { TErrorDetail } from "../types";

type TSchemas = {
  body?: ZodType;
  params?: ZodType;
  query?: ZodType;
};

const formatErrors = (error: ZodError, source: string): TErrorDetail[] => {
  return error.issues.map((issue) => ({
    field: issue.path.join(".") || source,
    message: issue.message,
  }));
};

const validateRequest = (schemas: TSchemas) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const errors: TErrorDetail[] = [];

    if (schemas.params) {
      const result = schemas.params.safeParse(req.params);
      if (!result.success) {
        errors.push(...formatErrors(result.error, "params"));
      }
    }

    if (schemas.query) {
      const result = schemas.query.safeParse(req.query);
      if (!result.success) {
        errors.push(...formatErrors(result.error, "query"));
      }
    }

    if (schemas.body) {
      const result = schemas.body.safeParse(req.body ?? {});
      if (!result.success) {
        errors.push(...formatErrors(result.error, "body"));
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
