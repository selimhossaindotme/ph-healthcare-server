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

const registerPatient = async (payload: RegisterPatientPayload) => {
  const { name, email, password } = payload;
  const data = await auth.api.signUpEmail({
    body: {
      name,
      email,
      password,
      deletedAt: new Date(),
    },
  });

  if (!data.user) {
    throw new Error("User registration failed");
  }

  // create a new patient record in the database
  try {
    const patientTnx = await prisma.$transaction(async (tnx) => {
      const patientData = await tnx.patient.create({
        data: {
          userId: data.user.id,
          name: payload.name,
          email: payload.email,
        },
      });

      return patientData;
    });

    return { ...data, patientTnx };
  } catch (error) {
    console.error("Error creating patient record:", error);
    await prisma.user.delete({
      where: {
        id: data.user.id,
      },
    });
    throw new Error("Failed to create patient record");
  }
};

const loginUser = async (payload: LoginUserPayload) => {
  const { email, password } = payload;
  const data = await auth.api.signInEmail({
    body: {
      email,
      password,
    },
  });

  if (data.user.status === userStatus.Blocked) {
    throw new Error("User is blocked");
  }
  if (data.user.status === userStatus.Deleted) {
    throw new Error("User is deleted");
  }

  return data;
};

export const AuthService = {
  registerPatient,
  loginUser,
};
