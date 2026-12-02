import { Request, Response } from "express";
import { SpecialtyService } from "./specialty.service";
import catchAsync from "../../shared/catchAsync";
import sendResponse from "../../shared/sendResponse";

const createSpecialty = catchAsync(async (req: Request, res: Response) => {
     // Access the uploaded file
    const payload = {
        ...req.body,
        icons: req.file?.path, // The path of the uploaded file in Cloudinary
    }

    const specialty = await SpecialtyService.createSpecialty(payload);
    sendResponse(res, {
        httpCode: 201,
        success: true,
        message: "Specialty created successfully",
       data: specialty,
    });
});


export const SpecialtyController = {
    createSpecialty
}