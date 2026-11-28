import { Role, Specialty } from "../../../generated/prisma/client";
import { auth } from "../../lib/auth";
import { prisma } from "../../lib/prisma";
import { ICreateDoctorPayload } from "./user.interface";

const createDoctor = async ( payload: ICreateDoctorPayload) => {
    const specialties : Specialty[] = []

    for(const specialtyId of payload.specialties) {
        const specialty = await prisma.specialty.findUnique({
            where: {
                id: specialtyId
            }
        })
        if(!specialty) {
            throw new Error(`Specialty with id ${specialtyId} not found`);
        }
        specialties.push(specialty);
    }

    const alreadyExistingDoctor = await prisma.doctor.findUnique({
        where: {
            email: payload.doctor.email
        }
    })

    if(alreadyExistingDoctor) {
        throw new Error(`Doctor with email ${payload.doctor.email} already exists`);
    }

    const userData = await auth.api.signUpEmail({
        body: {
            name: payload.doctor.name,
            email: payload.doctor.email,
            password: payload.password,
            role: Role.Doctor,
            needPasswordChange: true,
            deletedAt: new Date(),
        }
    })

    try {

        const doctorTnx = await prisma.$transaction(async (tnx) => {
            const doctorData = await tnx.doctor.create({
                data: {
                    userId: userData.user?.id,
                    ...payload.doctor,
                }
            })

            // create Doctor Specialty
         await tnx.doctorSpecialty.createMany({
                data: specialties.map(specialty => ({
                    doctorId: doctorData.id,
                    specialtyId: specialty.id
                }))
            })

            const doctor = await tnx.doctor.findUnique({
                where: {
                    id: doctorData.id
                },
                select: {
                    id: true,
                    name: true,
                    email: true,
                    profilePicture: true,
                    contactNumber: true,
                    address: true,
                    registrationNumber: true,
                    experience: true,
                    gender: true,
                    appointmentFee: true,
                    qualifications: true,
                    currentWorkingPlace: true,
                    designation: true,
                    createdAt: true,
                    updatedAt: true,
                    user: {
                        select: {
                            id: true,
                            name: true,
                            email: true,
                            role: true,
                            status: true,
                            emailVerified: true,
                            isDeleted: true,
                            image : true
                        }
                    },
                    specialties: {
                        select: {
                            specialty: {
                                select: {
                                    title: true
                                }
                            }
                        }
                    }
                }
            })

            return doctor;
        })
        
    } catch (error) {
        console.error("Error creating doctor record:", error);
        await prisma.user.delete({
            where: {
                id: userData.user?.id,
            },
        });
        throw new Error("Failed to create doctor record");
    }

}

export const userService = {
    createDoctor
}