import z from "zod";
import { Gender } from "../../../generated/prisma/enums";

export const createDoctorZodSchema = z.object({
  password: z
    .string("Password is required")
    .min(8, "password at least 8 character")
    .max(20, "password at most 20 character"),
  doctor: z.object({
    name: z
      .string("Name Is Required")
      .min(5, "Name At least 5 character")
      .max(20, "name at most 20 character"),
    email: z.email("Invalid Email Address"),
    address: z.string().optional(),
    contactNumber: z
      .string("ContractNumber is required")
      .min(11, "contractNumber minimum 11 character")
      .max(14, "max contractNumber 14 "),
    registrationNumber: z.string("Registration number is required"),
    experience: z
      .number("Experience must be a number")
      .int("experience must be integer")
      .nonnegative("experience can not be negative")
      .optional(),
    gender: z.enum(
      [Gender.Male, Gender.Female],
      "Gender must be male or female",
    ),
    appointmentFee: z
      .number("Appointment must be a number")
      .nonnegative("This is non negative Number"),
    qualifications: z.string().optional(),
    currentWorkingPlace: z.string().optional(),
    designation: z.string().optional(),
  }),

  specialties: z
    .array(z.uuid(), "Specialty must be an Array of String")
    .min(1, "at least 1 specialty is required"),
});



