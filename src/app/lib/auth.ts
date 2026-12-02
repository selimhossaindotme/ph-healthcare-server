import { betterAuth } from "better-auth";
import { bearer, emailOTP } from "better-auth/plugins";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { prisma } from "./prisma";
import { Role, userStatus } from "../../generated/prisma/enums";
import { sendEmail } from "../utils/email";

export const auth = betterAuth({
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
                                otp
                            }
                        })
                   }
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
    }
});