import { Router } from "express";
import { SpecialtyRoutes } from "../module/specialty/specialty.route";

const router = Router();

const moduleRouter = [
    {
        path: "/specialty",
        route: SpecialtyRoutes
    }
]

moduleRouter.forEach((route) => {
    router.use(route.path, route.route);
});

export const IndexRoutes = router;