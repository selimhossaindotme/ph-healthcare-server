import { Router } from "express";
import { AuthController } from "./auth.controller";
import { checkAuth } from "../../middleware/checkAuth";
import { Role } from "../../../generated/prisma/enums";

const router = Router();

router.post("/register", AuthController.createRegisterPatient);
router.post("/login", AuthController.loginUser);
router.get('/me', checkAuth(Role.Admin, Role.Doctor, Role.Patient, Role.Super_Admin), AuthController.getMe )
router.post("/refresh-token", AuthController.getNewToken)
router.post("/change-password", checkAuth(Role.Admin, Role.Doctor, Role.Patient, Role.Super_Admin), AuthController.changePassword)
router.post("/logout", checkAuth(Role.Admin, Role.Doctor, Role.Patient, Role.Super_Admin), AuthController.logoutUser)
router.post("/verify-email", AuthController.verifyEmail)
router.post("/forget-password", AuthController.forgetPassword)
router.post("/reset-password", AuthController.resetPassword)

router.get("/login/google", AuthController.googleLogin)
router.get("/google/success", AuthController.googleLoginSuccess)
router.get("/oauth/error", AuthController.handleOAuthError)

export const AuthRoutes = router;
