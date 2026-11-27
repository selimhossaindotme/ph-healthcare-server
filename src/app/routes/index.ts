import { Router } from "express";
import { SpecialtyRoutes } from "../module/specialty/specialty.route";
import { AuthRoutes } from "../module/auth/auth.route";

const router = Router();

const moduleRouter = [
    {
        path: "/specialty",
        route: SpecialtyRoutes
    },
    {
        path: "/auth",
        route: AuthRoutes
    }
]

moduleRouter.forEach((route) => {
    router.use(route.path, route.route);
});

export const IndexRoutes = router;