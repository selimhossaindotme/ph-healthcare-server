import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { prisma } from "./prisma";
import { Role, userStatus } from "../../generated/prisma/enums";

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
    }
});