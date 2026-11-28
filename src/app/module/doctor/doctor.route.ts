import { Router } from "express";
import { doctorsController } from "./doctor.controller";

const router = Router()

router.get("/", doctorsController.getAllDoctors)

export const doctorRoute = router