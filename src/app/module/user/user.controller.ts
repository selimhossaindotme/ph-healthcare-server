import { Request, Response } from "express";
import catchAsync from "../../shared/catchAsync";

import sendResponse from "../../shared/sendResponse";
import { StatusCodes } from "http-status-codes";
import { userService } from "./user.service";

const createDoctor = catchAsync(async ( req: Request, res: Response) => {
    const payload = req.body;

    const result = await userService.createDoctor(payload)

     sendResponse(res, {
        httpCode: StatusCodes.CREATED,
        success: true,
        message: "doctor create successfully",
        data: result
    })
})


export const userController ={
    createDoctor
}