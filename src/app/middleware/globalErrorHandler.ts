import { NextFunction, Request, Response } from "express";
import { envVars } from "../../config/env";
import {
	StatusCodes,
} from 'http-status-codes';
const globalErrorHandler = (err: any, req: Request, res: Response, next: NextFunction) => {

  if (envVars.NODE_ENV === "development") {
    console.error("error from global error handler:", err);
  }

  let statusCode : number = StatusCodes.INTERNAL_SERVER_ERROR; // Default to Internal Server Error

  let message : String = "Internal Server Error"; // Default message



  res.status(statusCode).json({
    success: false,
    message,
    error: err.message || "An unexpected error occurred"
  });
}

export default globalErrorHandler;