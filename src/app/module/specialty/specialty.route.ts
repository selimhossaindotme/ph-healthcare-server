import {  Router } from "express";
import { SpecialtyController } from "./specialty.controller";
import { checkAuth } from "../../middleware/checkAuth";
import { Role } from "../../../generated/prisma/enums";

const router = Router();

router.post("/",checkAuth(Role.Admin, Role.Super_Admin, Role.Doctor) ,SpecialtyController.createSpecialty);

export const SpecialtyRoutes = router;