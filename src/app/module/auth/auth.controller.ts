import { Request, Response } from "express";
import catchAsync from "../../shared/catchAsync";
import { AuthService } from "./auth.service";
import sendResponse from "../../shared/sendResponse";
import { StatusCodes } from "http-status-codes";
import { tokenUtils } from "../../utils/token";
import AppError from "../../errorHelpers/AppError";
import { cookieUtils } from "../../utils/cookie";
import { envVars } from "../../../config/env";
import { auth } from "../../lib/auth";

const createRegisterPatient = catchAsync(
  async (req: Request, res: Response) => {
    const payload = req.body;
    const result = await AuthService.registerPatient(payload);

    sendResponse(res, {
      httpCode: StatusCodes.CREATED,
      success: true,
      message: "Patient registered successfully",
      data: result,
    });
  },
);

const loginUser = catchAsync(async (req: Request, res: Response) => {
  const payload = req.body;
  const result = await AuthService.loginUser(payload);
  const { accessToken, refreshToken, token, ...rest } = result;

  tokenUtils.setAccessTokenCookie(res, accessToken);
  tokenUtils.setRefreshTokenCookie(res, refreshToken);
  tokenUtils.setBetterAuthSessionCookie(res, token);

  sendResponse(res, {
    httpCode: StatusCodes.OK,
    success: true,
    message: "User logged in successfully",
    data: {
      token,
      accessToken,
      refreshToken,
      ...rest,
    },
  });
});

const getMe = catchAsync(async (req: Request, res: Response) => {
  const userId = req.user.userId;
  const result = await AuthService.getMe(userId as string);

  sendResponse(res, {
    httpCode: StatusCodes.OK,
    success: true,
    message: "User Profile fetched successfully",
    data: result,
  });
});

const getNewToken = catchAsync(async (req: Request, res: Response) => {
  const refreshToken = req.cookies?.refreshToken;

  const betterAuthSessionToken = req.cookies?.['better-auth.session_Token'];

  if (!refreshToken) {
    throw new AppError(StatusCodes.UNAUTHORIZED, "Refresh token is missing");
  }

  if (!betterAuthSessionToken) {
    throw new AppError(StatusCodes.UNAUTHORIZED, "Session token is missing");
  }

  const result = await AuthService.getNewToken(
    refreshToken,
    betterAuthSessionToken,
  );

  const { newAccessToken, newRefreshToken, sessionToken } = result;

  tokenUtils.setAccessTokenCookie(res, newAccessToken);
  tokenUtils.setRefreshTokenCookie(res, newRefreshToken);
  tokenUtils.setBetterAuthSessionCookie(res, sessionToken);

  sendResponse(res, {
    httpCode: StatusCodes.OK,
    success: true,
    message: "New tokens generated successfully",
    data: result,
  });
});

const changePassword = catchAsync(async (req: Request, res: Response) => {
  const payload = req.body;
  const betterAuthSessionToken = req.cookies?.['better-auth.session_Token'];

  if (!betterAuthSessionToken) {
    throw new AppError(StatusCodes.UNAUTHORIZED, "Session token is missing");
  }

  const result = await AuthService.changePassword(payload, betterAuthSessionToken);

  const { accessToken, refreshToken, token } = result;
  if (!token) {
    throw new AppError(StatusCodes.UNAUTHORIZED, "Session token is missing");
  }

  tokenUtils.setAccessTokenCookie(res, accessToken);
  tokenUtils.setRefreshTokenCookie(res, refreshToken);
  tokenUtils.setBetterAuthSessionCookie(res, token);

  sendResponse(res, {
    httpCode: StatusCodes.OK,
    success: true,
    message: "Password changed successfully",
    data: result,
  });
})

const logoutUser = catchAsync(async (req: Request, res: Response) => {
  const betterAuthSessionToken = req.cookies?.['better-auth.session_Token'];
  if (!betterAuthSessionToken) {
    throw new AppError(StatusCodes.UNAUTHORIZED, "Session token is missing");
  }

  const result = await AuthService.logoutUser(betterAuthSessionToken);

  // Clear the session cookies
  cookieUtils.clearCookie(res, 'accessToken', {
    httpOnly: true,
    secure: true,
    sameSite: 'none',
  });
  cookieUtils.clearCookie(res, 'refreshToken', {
    httpOnly: true,
    secure: true,
    sameSite: 'none',
  });
  cookieUtils.clearCookie(res, 'better-auth.session_Token', {
    httpOnly: true,
    secure: true,
    sameSite: 'none',
  });
  sendResponse(res, {
    httpCode: StatusCodes.OK,
    success: true,
    message: "User logged out successfully",
    data: result,
  });
});

const verifyEmail = catchAsync(async (req: Request, res: Response) => {
  const { email, otp } = req.body;
  const result = await AuthService.verifyEmail(email, otp);

  sendResponse(res, {
    httpCode: StatusCodes.OK,
    success: true,
    message: "Email verified successfully",

  });
})

const forgetPassword = catchAsync(async (req: Request, res: Response) => {
  const { email } = req.body;
  const result = await AuthService.forgetPassword(email);
  sendResponse(res, { 
    httpCode: StatusCodes.OK,
    success: true,
    message: "Forget password email sent successfully",
    data: result
  })
})

const resetPassword = catchAsync(async (req: Request, res: Response) => {
  const { email, otp, newPassword } = req.body;
  const result = await AuthService.resetPassword(email, otp, newPassword);
  sendResponse(res, {
    httpCode: StatusCodes.OK,
    success: true,
    message: "Password reset successfully",
    data: result
  })
})

const googleLogin = catchAsync(async (req: Request, res: Response) => {
  const redirectPath = req.query.redirect || "/dashboard";

  const encodedRedirectPath = encodeURIComponent(redirectPath as string);

  const callbackUrl = `${envVars.BETTER_AUTH_URL}/api/v1/auth/google/success?redirect=${encodedRedirectPath}`;

  res.render("googleRedirect", // googleRedirect asche mainly templates files er googleRedirect.ejs file theke, jekhane callbackUrl ke use kore user ke redirect kora hobe. 
    { 
      callbackUrl: callbackUrl,
      betterAuthUrl: envVars.BETTER_AUTH_URL, 
   });  
   
})

const googleLoginSuccess = catchAsync(async (req: Request, res: Response) => {
    const redirectPath = req.query.redirect as string || "/dashboard";

    const sessionToken = req.cookies?.['better-auth.session_Token'];

    if (!sessionToken) {
       return res.redirect(`${envVars.FRONTEND_URL}/login?error=oauth_failed`);
    }

    const session = await auth.api.getSession({
      headers: new Headers({
        cookie: `better-auth.session_Token=${sessionToken}`,
      }),
    });

    if (session && !session.user){
      return res.redirect(`${envVars.FRONTEND_URL}/login?error=no_user_found`);
    }

    const result = await AuthService.googleLoginSuccess(session as any);

    if (!result) {
      return res.redirect(`${envVars.FRONTEND_URL}/login?error=oauth_failed`);
    }

    const { accessToken, refreshToken, } = result;

    tokenUtils.setAccessTokenCookie(res, accessToken);
    tokenUtils.setRefreshTokenCookie(res, refreshToken);

    const isValidRedirectPath = redirectPath.startsWith("/") && !redirectPath.startsWith("://");

    const finalRedirectPath = isValidRedirectPath ? redirectPath : "/dashboard";

    res.redirect(`${envVars.FRONTEND_URL}${finalRedirectPath}`);

})

const handleOAuthError = catchAsync(async (req: Request, res: Response) => {
  const error = req.query.error as string || "Unknown error occurred during OAuth login";
  res.redirect(`${envVars.FRONTEND_URL}/login?error=${encodeURIComponent(error)}`);
})


export const AuthController = {
  createRegisterPatient,
  loginUser,
  getMe,
  getNewToken,
  changePassword,
  logoutUser,
  verifyEmail,
  forgetPassword,
  resetPassword,
  googleLogin,
  googleLoginSuccess,
  handleOAuthError
};
