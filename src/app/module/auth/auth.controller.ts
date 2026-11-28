import { Request, Response } from "express";
import catchAsync from "../../shared/catchAsync";
import { AuthService } from "./auth.service";
import sendResponse from "../../shared/sendResponse";
import { StatusCodes } from "http-status-codes";

const createRegisterPatient = catchAsync( async (req: Request, res: Response) => {
    const payload = req.body;
    const result = await AuthService.registerPatient(payload);

    sendResponse(res, {
        httpCode: StatusCodes.CREATED,
        success: true,
        message: "Patient registered successfully",
        data: result
    })
})

const loginUser = catchAsync( async (req: Request, res: Response) => {
    const payload = req.body;
    const result = await AuthService.loginUser(payload);

    sendResponse(res, {
        httpCode: StatusCodes.OK,
        success: true,
        message: "User logged in successfully",
        data: result
    })
})

export const AuthController = {
    createRegisterPatient,
    loginUser
}