import { betterAuth } from "better-auth";
import { bearer, emailOTP } from "better-auth/plugins";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { prisma } from "./prisma";
import { Role, userStatus } from "../../generated/prisma/enums";
import { sendEmail } from "../utils/email";
import AppError from "../errorHelpers/AppError";
import { StatusCodes } from "http-status-codes";
import { envVars } from "../../config/env";

export const auth = betterAuth({
    baseURL: envVars.BETTER_AUTH_URL,
    secret: envVars.BETTER_AUTH_SECRET,
    database: prismaAdapter(prisma, {
        provider: "postgresql", // or "mysql", "sqlite", ...etc
    }),

    user: {
        additionalFields: {
            role: {
                type: "string",
                defaultValue: Role.Patient,
            },
            status: {
                type: "string",
                defaultValue: userStatus.Active,
            },
            needPasswordChange: {
                type: "boolean",
                defaultValue: false,
            },
            isDeleted: {
                type: "boolean",
                defaultValue: false,
            },
            deletedAt: {
                type: "date",
                defaultValue: null,
            },

        }
    },

    emailAndPassword: {
        enabled: true,
        requireEmailVerification: true,
    },

    socialProviders: {
        google: {
            clientId: envVars.BETTER_AUTH_GOOGLE_CLIENT_ID,
            clientSecret: envVars.BETTER_AUTH_GOOGLE_CLIENT_SECRET,
            redirectUri: envVars.BETTER_AUTH_GOOGLE_REDIRECT_URI,

            mapProfileToUser: (profile) => {
                return {
                    role: Role.Patient,
                    status: userStatus.Active,
                    needPasswordChange: false,
                    emailVerified: true,
                    isDeleted: false,
                    deletedAt: null,
                    name: profile.name,
                    email: profile.email,
                    image: profile.picture,
                    
                }
            }
        },
    },

    // redirectUrls: {
    //     signIn: envVars
    //     signUp: envVars.BETTER_AUTH.SIGN_UP_REDIRECT_URL,
    // },

    emailVerification: {
        sendOnSignUp: true,
        sendOnSignIn: true,
        autoSignInAfterVerification: true,
    },

    plugins: [
        bearer(),
        emailOTP({
            overrideDefaultEmailVerification: true,
            async sendVerificationOTP({
                email,
                otp,
                type
            }){
                if(type === "email-verification"){
                   const user = await prisma.user.findUnique({
                    where: {
                        email: email
                    }
                   }) 

                   if (user && !user.emailVerified){
                        await sendEmail({
                            to: email,
                            subject: "Verify your email",
                            template: "otp",
                            templateData: {
                                name: user.name,
                                otp,
                                type,
                                expiresIn: "2 minutes"
                            }
                        })
                   }
                }
                // forget password email verification
                else if(type === "forget-password"){
                    const user = await prisma.user.findUnique({
                        where: {
                            email: email
                        }
                    })

                    if (!user){
                        throw new AppError(StatusCodes.NOT_FOUND, "User not found");
                    }
                    await sendEmail({
                        to: email,
                        subject: "Reset your password",
                        template: "otp",
                        templateData: {
                            name: user.name,
                            otp,
                            type,
                            expiresIn: "2 minutes"
                        }
                    })
                }
                
            },
            expiresIn: 2*60, // 2 minutes
            otpLength: 6,

        })
    ],

    session: {
        expiresIn: 60*60*60*24,
        updateAge: 60*60*60*24,
        cookieCache: {
            enabled: true,
            maxAge: 60*60*60*24,
        }
    },

    advanced: {
       useSecureCookies: false, // set to true in production
       cookies: {
        status: {
            attributes: {
                sameSite: "none",
                secure: true,
                httpOnly: true,
                path: "/",
            }
        },
        sessionToken: {
            attributes: {
                sameSite: "none",
                secure: true,
                httpOnly: true,
                path: "/",
            }
        }
       } 
    }
});