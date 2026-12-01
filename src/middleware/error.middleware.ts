import type { NextFunction, Request, Response } from "express";
import AppError from "../utils/AppError";

const badInputCodes = ["22P02", "22001", "22003", "22007", "22008", "23502", "23503", "23514"];

const globalErrorHandler = (
  err: any,
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      success: false,
      message: err.message,
      errors: err.errors,
    });
  } else if (err.type === "entity.parse.failed") {
    res.status(400).json({
      success: false,
      message: "Invalid JSON body",
    });
  } else if (err.code === "23505") {
    res.status(409).json({
      success: false,
      message: "Duplicate value already exists",
    });
  } else if (badInputCodes.includes(err.code)) {
    res.status(400).json({
      success: false,
      message: "Invalid input data",
    });
  } else {
    console.error(err);
    res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

export default globalErrorHandler;
