import { Request, Response } from "express";
import { SpecialtyService } from "./specialty.service";

const createSpecialty = async (req: Request, res: Response) => {
    try {
        const payload = req.body;
        const result = await SpecialtyService.createSpecialty(payload);
        res.status(200).json(result);
    } catch (error) {
        console.error("Error creating specialty:", error);
        res.status(500).json({ error: "Internal server error" });
    }
}

export const SpecialtyController = {
    createSpecialty
}