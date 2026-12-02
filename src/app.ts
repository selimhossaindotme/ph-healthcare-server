import express, { Application, Request, Response } from "express";
import { IndexRoutes } from "./app/routes";
import globalErrorHandler from "./app/middleware/globalErrorHandler";
import notFound from "./app/middleware/notFound";
import cookieParser from "cookie-parser";
import { auth } from "./app/lib/auth";
import { toNodeHandler } from "better-auth/node";
import path from "node:path";

const app: Application = express();

app.use("/api/auth", toNodeHandler(auth)); // better-auth middleware

app.set("view engine", "ejs");
app.set("views",path.resolve(process.cwd(), "src/app/templates"));



// Enable URL-encoded form data parsing
app.use(express.urlencoded({ extended: true }));

// Middleware to parse JSON bodies
app.use(express.json());

// better-auth middleware
// app.all("/api/auth/*", toNodeHandler(auth));
app.use(cookieParser())
app.use("/api/v1", IndexRoutes);
// Basic route
app.get('/', (req: Request, res: Response) => {
  res.send('Hello, TypeScript + Express!');
});


// global error handler
app.use(globalErrorHandler)
// not found route handler
app.use(notFound);

export default app;