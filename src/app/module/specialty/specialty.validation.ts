import z from "zod";

const createSpecialtyZodSchema = z.object({
  title: z.string().min(2).max(100),
  description: z.string().max(500).optional(),
})


export const SpecialtyValidation = {
  createSpecialtyZodSchema,
};