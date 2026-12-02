import {  Router } from "express";
import { SpecialtyController } from "./specialty.controller";
import { checkAuth } from "../../middleware/checkAuth";
import { Role } from "../../../generated/prisma/enums";
import { multerUpload } from "../../../config/multer.config";
import validateRequest from "../../middleware/validateRequest";
import { SpecialtyValidation } from "./specialty.validation";

const router = Router();

router.post("/",checkAuth(Role.Admin, Role.Super_Admin, Role.Doctor),
multerUpload.single("file"),
validateRequest(SpecialtyValidation.createSpecialtyZodSchema),
SpecialtyController.createSpecialty);



export const SpecialtyRoutes = router;