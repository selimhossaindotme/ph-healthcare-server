import { Router } from "express";
import { SpecialtyRoutes } from "../module/specialty/specialty.route";
import { AuthRoutes } from "../module/auth/auth.route";
import path from "node:path";
import { userRoute } from "../module/user/user.route";
import { doctorRoute } from "../module/doctor/doctor.route";

const router = Router();

const moduleRouter = [
    {
        path: "/specialty",
        route: SpecialtyRoutes
    },
    {
        path: "/auth",
        route: AuthRoutes
    },
    {
        path: "/users",
        route: userRoute
    },
    {
        path: '/doctors',
        route: doctorRoute
    }
    
]

moduleRouter.forEach((route) => {
    router.use(route.path, route.route);
});

export const IndexRoutes = router;