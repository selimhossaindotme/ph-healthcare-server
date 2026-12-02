import { JwtPayload, SignOptions } from "jsonwebtoken";
import { jwtUtils } from "./jwt";
import { envVars } from "../../config/env";
import { Response } from "express";
import { cookieUtils } from "./cookie";
import ms, { StringValue } from "ms"
import { number } from "zod";
// create accessToken
const getAccessToken =  (payload: JwtPayload) => {
    const accessToken = jwtUtils.createToken(payload, envVars.ACCESS_TOKEN_SECRET, { expiresIn: envVars.ACCESS_TOKEN_EXPRIRES_IN} as SignOptions)
    
    return accessToken
}

// create refreshToken
const getRefreshToken =  (payload: JwtPayload) => {
    const refreshToken = jwtUtils.createToken(payload, envVars.REFRESH_TOKEN_SECRET, { expiresIn: envVars.REFRESH_TOKEN_EXPRIRES_IN} as SignOptions)

    return refreshToken
}

const setAccessTokenCookie = (res: Response, token: string) => {
   
    cookieUtils.setCookie(res, 'accessToken', token, {
        httpOnly: true,
        secure: true,
        sameSite: "none",
        path:'/',
        maxAge: 60*60*60*24
    })
}

const setRefreshTokenCookie = (res: Response, token: string) => {
    
    cookieUtils.setCookie(res, 'refreshToken', token, {
        httpOnly: true,
        secure: true,
        sameSite: "none",
        path:'/',
        maxAge: 60*60*60*24*7
    })
}

const setBetterAuthSessionCookie = (res: Response, token: string) => {
   
    cookieUtils.setCookie(res, 'better-auth.session_Token', token, {
        httpOnly: true,
        secure: true,
        sameSite: "none",
        path:'/',
        maxAge: 60*60*60*24
    })
}


export const tokenUtils = {
    getAccessToken,
    getRefreshToken,
    setAccessTokenCookie,
    setBetterAuthSessionCookie,
    setRefreshTokenCookie
}