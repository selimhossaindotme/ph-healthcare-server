import { userStatus } from "../../../generated/prisma/enums";
import { auth } from "../../lib/auth";
import { prisma } from "../../lib/prisma";

interface RegisterPatientPayload {
    name: string;
    email: string;
    password: string;
 
}

interface LoginUserPayload {
    email: string;
    password: string;
}

const registerPatient = async ( payload : RegisterPatientPayload ) => {
    const { name, email, password } = payload;
    const data = await auth.api.signUpEmail({
        body: {
            name,
            email,
            password,
            deletedAt: new Date()
        }
    })

    if (!data.user) {
        throw new Error("User registration failed");
    }

    // create a new patient record in the database
    // const patient = await prisma.$transaction( async (tnx) => {

    // })

    return data;
}

const loginUser = async ( payload: LoginUserPayload ) => {
    const { email, password } = payload;
    const data = await auth.api.signInEmail({
        body: {
            email,
            password
        }
    })

    if (data.user.status === userStatus.Blocked){
        throw new Error("User is blocked");
    }
    if (data.user.status === userStatus.Deleted){
        throw new Error("User is deleted");
    }

    return data;
}

export const AuthService = {
    registerPatient,
    loginUser
}