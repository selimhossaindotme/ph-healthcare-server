import { NextFunction, Request, Response } from "express";
import { Role, userStatus } from "../../generated/prisma/enums";
import { cookieUtils } from "../utils/cookie";
import AppError from "../errorHelpers/AppError";
import { StatusCodes } from "http-status-codes";
import { prisma } from "../lib/prisma";
import { jwtUtils } from "../utils/jwt";
import { envVars } from "../../config/env";

export const checkAuth =
  (...authRoles: Role[]) =>
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      // session token verify
      const sessionToken = cookieUtils.getCookie(
        req,
        "better-auth.session_Token",
      );
      if (!sessionToken) {
        throw new AppError(
          StatusCodes.UNAUTHORIZED,
          "Unauthorized access ! No Access token provider",
        );
      }

      if (sessionToken) {
        const sessionExist = await prisma.session.findFirst({
          where: {
            token: sessionToken,
            expiresAt: {
              gt: new Date(),
            },
          },
          include: {
            user: true,
          },
        });

        if (sessionExist && sessionExist.user) {
          const user = sessionExist.user;
          const now = new Date();
          const expiresAt = new Date(sessionExist.expiresAt);
          const createAt = new Date(sessionExist.createdAt);

          const sessionLifeTime = expiresAt.getTime() - createAt.getTime();
          const timeRemaining = expiresAt.getTime() - now.getTime();
          const percentRemaining = (timeRemaining / sessionLifeTime) * 100;

          if (percentRemaining < 20) {
            res.setHeader("X-Session-Refresh", "true");
            res.setHeader("X-Session-Expires-At", expiresAt.toISOString());
            res.setHeader("X-Time-Remaining", timeRemaining.toString());
          }

          if (
            user.status === userStatus.Blocked ||
            user.status === userStatus.Deleted
          ) {
            throw new AppError(
              StatusCodes.UNAUTHORIZED,
              "Unauthorized access ! No Access token provider",
            );
          }

          if (user.isDeleted) {
            throw new AppError(
              StatusCodes.UNAUTHORIZED,
              "Unauthorized access ! No Access token provider",
            );
          }

          if (authRoles.length > 0 && !authRoles.includes(user.role)) {
            throw new AppError(
              StatusCodes.FORBIDDEN,
              "Forbidden access ! No Access token provider",
            );
          }
        //   error handle er jno app-> interface-> index.d.ts
          req.user = {
            userId : user.id,
            role: user.role,
            email: user.email
          };
        }
      }

      // access Token

      const accessToken = cookieUtils.getCookie(req, "accessToken");
      if (!accessToken) {
        throw new AppError(
          StatusCodes.UNAUTHORIZED,
          "Unauthorized access ! No Access token provider",
        );
      }

      const verifiedToken = jwtUtils.verifyToken(
        accessToken,
        envVars.ACCESS_TOKEN_SECRET,
      );

      if (!verifiedToken.success) {
        throw new AppError(
          StatusCodes.UNAUTHORIZED,
          "Unauthorized access ! No Access token provider",
        );
      }

      if (
        authRoles.length > 0 &&
        (!verifiedToken.data || !authRoles.includes(verifiedToken.data.role))
      ) {
        throw new AppError(
          StatusCodes.FORBIDDEN,
          "Forbidden access ! No Access token provider",
        );
      }

      next();
    } catch (error: any) {
      next(error);
    }
  };
