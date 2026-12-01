import type { NextFunction, Request, Response } from "express";
import AppError from "../utils/AppError";

const badInputCodes = ["22P02", "22001", "22003", "22007", "22008", "23502", "23503", "23514"];

const globalErrorHandler = (
  err: any,
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  let statusCode = 500;
  let message = "Internal Server Error";
  let errors;

  if (err instanceof AppError) {
    statusCode = err.statusCode;
    message = err.message;
    errors = err.errors;
  } else if (err.type === "entity.parse.failed") {
    statusCode = 400;
    message = "Invalid JSON body";
  } else if (err.code === "23505") {
    statusCode = 409;
    message = "Duplicate value already exists";
  } else if (badInputCodes.includes(err.code)) {
    statusCode = 400;
    message = "Invalid input data";
  } else {
    console.error(err);
  }

  const response: Record<string, unknown> = {
    success: false,
    message,
  };

  if (errors) {
    response.errors = errors;
  }

  res.status(statusCode).json(response);
};

export default globalErrorHandler;
