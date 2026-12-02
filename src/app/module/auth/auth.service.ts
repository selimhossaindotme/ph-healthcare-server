import { StatusCodes } from "http-status-codes";
import { envVars } from "../../../config/env";
import { Role, userStatus } from "../../../generated/prisma/enums";
import AppError from "../../errorHelpers/AppError";
import { auth } from "../../lib/auth";
import { prisma } from "../../lib/prisma";
import { jwtUtils } from "../../utils/jwt";
import { tokenUtils } from "../../utils/token";
import { JwtPayload } from "jsonwebtoken";

interface RegisterPatientPayload {
  name: string;
  email: string;
  password: string;
}

interface LoginUserPayload {
  email: string;
  password: string;
}
interface IChangePasswordPayload {
  oldPassword: string;
  newPassword: string;
}

// register patient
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
// login user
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

  // accessToken create
  const accessToken = tokenUtils.getAccessToken({
    userId: data.user.id,
    role: data.user.role,
    name: data.user.name,
    email: data.user.email,
    status: data.user.status,
    isDeletes: data.user.isDeleted,
    emailVerified: data.user.emailVerified,
  });

  // create reFresh Token

  const refreshToken = tokenUtils.getAccessToken({
    userId: data.user.id,
    role: data.user.role,
    name: data.user.name,
    email: data.user.email,
    status: data.user.status,
    isDeletes: data.user.isDeleted,
    emailVerified: data.user.emailVerified,
  });

  return {
    ...data,
    accessToken,
    refreshToken,
  };
};
// get user profile
const getMe = async (userId: string) => {
  const isUserExists = await prisma.user.findUnique({
    where: {
      id: userId,
    },
    include: {
      patients: true,
      doctors: true,
    },
  });
  return isUserExists;
};
// create new access token and refresh token
const getNewToken = async (refreshToken: string, sessionToken: string) => {
  // 1. Find existing session
  const session = await prisma.session.findUnique({
    where: {
      token: sessionToken,
    },
    include: {
      user: true,
    },
  });

  // console.log(session, "Session")

  if (!session) {
    throw new AppError(StatusCodes.UNAUTHORIZED, "Invalid session token");
  }

  // 2. Check session expiry
  if (session.expiresAt <= new Date()) {
    throw new AppError(StatusCodes.UNAUTHORIZED, "Session expired");
  }

  // 3. Verify refresh token
  const verifyRefreshToken = jwtUtils.verifyToken(
    refreshToken,
    envVars.ACCESS_TOKEN_SECRET,
  );

  // console.log(verifyRefreshToken)

  if (!verifyRefreshToken.success || !verifyRefreshToken.data) {
    throw new AppError(StatusCodes.UNAUTHORIZED, "Invalid refresh token");
  }

  const data = verifyRefreshToken.data as JwtPayload;

  // 4. Verify refresh token belongs to session user
  if (data.userId !== session.userId) {
    throw new AppError(
      StatusCodes.UNAUTHORIZED,
      "Refresh token does not match session",
    );
  }

  // 5. Create new access token
  const newAccessToken = tokenUtils.getAccessToken({
    userId: session.user.id,
    role: session.user.role,
    name: session.user.name,
    email: session.user.email,
    status: session.user.status,
    isDeleted: session.user.isDeleted,
    emailVerified: session.user.emailVerified,
  });

  // 6. Create new refresh token
  const newRefreshToken = tokenUtils.getRefreshToken({
    userId: session.user.id,
    role: session.user.role,
    name: session.user.name,
    email: session.user.email,
    status: session.user.status,
    isDeleted: session.user.isDeleted,
    emailVerified: session.user.emailVerified,
  });

  // 7. Update session expiry
  const updatedSession = await prisma.session.update({
    where: {
      token: sessionToken,
    },
    data: {
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
      updatedAt: new Date(),
    },
  });

  return {
    newAccessToken,
    newRefreshToken,
    sessionToken: updatedSession.token,
  };
};

// change password
const changePassword = async (
  payload: IChangePasswordPayload,
  sessionToken: string,
) => {
  const { oldPassword, newPassword } = payload;
  // 1. Find existing session
  const session = await auth.api.getSession({
    headers: {
      Authorization: `Bearer ${sessionToken}`,
    },
  });

  if (!session) {
    throw new AppError(StatusCodes.UNAUTHORIZED, "Invalid session token");
  }

  // console.log(session, "Session")

  const result = await auth.api.changePassword({
    body: {
      currentPassword: oldPassword,
      newPassword,
      revokeOtherSessions: true, // Optional: revoke all other sessions
    },
    headers: new Headers({
      Authorization: `Bearer ${sessionToken}`,
    }),
  });

  // if user need to change password then update the user needPasswordChange field to false
  if (session.user.needPasswordChange === true) {
    await prisma.user.update({
      where: {
        id: session.user.id,
      },
      data: {
        needPasswordChange: false,
      },
    });
  }

  // again access token and refresh token create
  const accessToken = tokenUtils.getAccessToken({
    userId: session.user.id,
    role: session.user.role,
    name: session.user.name,
    email: session.user.email,
    status: session.user.status,
    isDeletes: session.user.isDeleted,
    emailVerified: session.user.emailVerified,
  });

  // create reFresh Token

  const refreshToken = tokenUtils.getAccessToken({
    userId: session.user.id,
    role: session.user.role,
    name: session.user.name,
    email: session.user.email,
    status: session.user.status,
    isDeletes: session.user.isDeleted,
    emailVerified: session.user.emailVerified,
  });

  return {
    ...result,
    accessToken,
    refreshToken,
  };
};
// logout user
const logoutUser = async (sessionToken: string) => {
  const result = await auth.api.signOut({
    headers: {
      Authorization: `Bearer ${sessionToken}`,
    },
  });

  return result;
};
// email verification
const verifyEmail = async (email: string, otp: string) => {
  const result = await auth.api.verifyEmailOTP({
    body: {
      email,
      otp,
    },
  });
  if (result.status && !result.user.emailVerified) {
    await prisma.user.update({
      where: {
        email: email,
      },
      data: {
        emailVerified: true,
      },
    });
  }

  return result;
};

// forget password
const forgetPassword = async (email: string) => {
  const isUserExists = await prisma.user.findUnique({
    where: {
      email: email,
    },
  });
  if (!isUserExists) {
    throw new AppError(StatusCodes.NOT_FOUND, "User not found");
  }

  if (!isUserExists.emailVerified) {
    throw new AppError(StatusCodes.BAD_REQUEST, "Email is not verified");
  }

  if (isUserExists.status === userStatus.Blocked) {
    throw new AppError(StatusCodes.FORBIDDEN, "User is blocked");
  }
  if (isUserExists.status === userStatus.Deleted) {
    throw new AppError(StatusCodes.FORBIDDEN, "User is deleted");
  }

  await auth.api.requestPasswordResetEmailOTP({
    body: {
      email,
    },
  });
};

// reset password
const resetPassword = async (
  email: string,
  otp: string,
  newPassword: string,
) => {
  const isUserExists = await prisma.user.findUnique({
    where: {
      email: email,
    },
  });
  if (!isUserExists) {
    throw new AppError(StatusCodes.NOT_FOUND, "User not found");
  }

  if (!isUserExists.emailVerified) {
    throw new AppError(StatusCodes.BAD_REQUEST, "Email is not verified");
  }

  if (isUserExists.status === userStatus.Blocked) {
    throw new AppError(StatusCodes.FORBIDDEN, "User is blocked");
  }
  if (isUserExists.status === userStatus.Deleted) {
    throw new AppError(StatusCodes.FORBIDDEN, "User is deleted");
  }
  // update the needPasswordChange field to false if it is true
  if (isUserExists.needPasswordChange === true) {
    await prisma.user.update({
      where: {
        email: email,
      },
      data: {
        needPasswordChange: false,
      },
    });
  }

  await auth.api.resetPasswordEmailOTP({
    body: {
      email,
      otp,
      password: newPassword,
    },
  });
  // delete all session of user
  await prisma.session.deleteMany({
    where: {
      userId: isUserExists.id,
    },
  });
};

const googleLoginSuccess = async (session : Record<string, any>) => {
  const isPatientExists = await prisma.patient.findUnique({
    where: {
      userId: session.user.id,
    },
  });
  if (!isPatientExists) {
    await prisma.patient.create({
      data: {
        userId: session.user.id,
        name: session.user.name,
        email: session.user.email,
        image: session.user.image,
      },
    });

    const accessToken = tokenUtils.getAccessToken({
      userId: session.user.id,
      role: session.user.role,
      name: session.user.name,
      email: session.user.email,
      status: session.user.status,
      isDeletes: session.user.isDeleted,
      emailVerified: session.user.emailVerified,
    });

    // create reFresh Token
    const refreshToken = tokenUtils.getAccessToken({
      userId: session.user.id,
      role: session.user.role,
      name: session.user.name,
      email: session.user.email,
      status: session.user.status,
      isDeletes: session.user.isDeleted,
      emailVerified: session.user.emailVerified,
    });

    return {
      accessToken,
      refreshToken,
    };

    

  }



}

export const AuthService = {
  registerPatient,
  loginUser,
  getMe,
  getNewToken,
  changePassword,
  logoutUser,
  verifyEmail,
  resetPassword,
  forgetPassword,
  googleLoginSuccess,
};
