import { prisma } from "../../lib/prisma"

const gelAllDoctors = async () => {
    const doctors = await prisma.doctor.findMany({
        include: {
            user: true,
            specialties: {
                include: {
                    specialty: true
                }
            },

        }
    })

    return doctors
}

export const doctorServices = {
    gelAllDoctors

    // getDoctorById
    // UpdateDoctor
    // deleteDoctor
}