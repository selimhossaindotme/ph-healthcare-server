import { NextFunction, Request, Response } from "express";
import z from "zod";

const validateRequest = (zodSchema: z.ZodObject) => {
  return (req: Request, res: Response, next: NextFunction) => {
  //  file upload handling
    if(req.body.data) {
      req.body = JSON.parse(req.body.data);
    }
   
    const parseResult = zodSchema.safeParse(req.body);

    if (!parseResult.success) {
      next(parseResult.error);
    }

    req.body = parseResult.data;

    next();
  };
};

export default validateRequest