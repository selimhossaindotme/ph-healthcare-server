import { NextFunction, Request, RequestHandler, Response } from "express";

const catchAsync = (fn: RequestHandler ) => {
    return async (req: Request, res: Response, next: NextFunction) => {
        try {
            await fn(req, res, next);

        } catch (error : any) {
            res.status(500).json({
                success: false,
                message: "failed to fetch data",
                error: error instanceof Error ? error.message : String(error)

            })
        }
    }
}

export default catchAsync;