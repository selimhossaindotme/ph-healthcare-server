import { Request, Response } from "express";
import catchAsync from "../../shared/catchAsync";
import { doctorServices } from "./doctor.service";
import sendResponse from "../../shared/sendResponse";
import { StatusCodes } from "http-status-codes";

const getAllDoctors = catchAsync(async(req: Request, res: Response) => {
    const result = await doctorServices.gelAllDoctors()
    
    sendResponse(res, {
        httpCode: StatusCodes.ACCEPTED,
        success: true,
        message: "get All doctor ",
        data: result
    });
})

export const doctorsController = {
    getAllDoctors
}