import { NextFunction, Request, Response } from "express";
import { envVars } from "../../config/env";
import {
	StatusCodes,
} from 'http-status-codes';
import z from "zod";
import AppError from "../errorHelpers/AppError";
import { deleteImageFromCloudinary } from "../../config/cloudinary.config";

interface TErrorSources {
  path: string,
  message: string
}

interface TErrorResponse {
  success : boolean
  message : string
  errorSources ?: TErrorSources[]
  error?: unknown
  stack?: string
  
}


const globalErrorHandler = async (err: any, req: Request, res: Response, next: NextFunction) => {

  if (envVars.NODE_ENV === "development") {
    console.error("error from global error handler:", err);
  }

  if (req.file){
    await deleteImageFromCloudinary(req.file.path)
  }

  if(req.files && Array.isArray(req.files) && req.files.length > 0) {
    const imageUrls = req.files.map((file: any) => file.path);
    for (const url of imageUrls) {
      await deleteImageFromCloudinary(url);
    }
  }

  let  errorSource: TErrorSources[] = []

  let statusCode : number = StatusCodes.INTERNAL_SERVER_ERROR; // Default to Internal Server Error

  let message : string = "Internal Server Error"; // Default message
  let stack: string | undefined;
  if( err instanceof z.ZodError){
    statusCode = StatusCodes.BAD_REQUEST,
    message = "zod validation error",

    err.issues.forEach(issue => {
      errorSource.push({
        path: issue.path.join(" => ") || "unknown",
        message: issue.message,
      })
    })

    stack = err.stack
  } 
  else if (err instanceof AppError) {
    statusCode = err.statusCode
    message = err.message
    stack = err.stack;
    errorSource = [
      {
        path: '',
        message: err.message
      }
    ]
  }

  else if ( err instanceof Error) {
    statusCode = StatusCodes.INTERNAL_SERVER_ERROR;
    message = err.message;
    stack = err.stack;
    errorSource = [
      {
        path: '',
        message: err.message
      }
    ]
  }

  const errorResponse : TErrorResponse = {
    success: false,
    message: message,
    errorSources: errorSource,
    error: envVars.NODE_ENV === "development" ? err : undefined,
    stack: envVars.NODE_ENV === "development" ? stack : undefined
  }


  res.status(statusCode).json(errorResponse);
}

export default globalErrorHandler;