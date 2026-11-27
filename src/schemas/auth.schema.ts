import { z } from 'zod'

export const RegistrationSchema = z.object({
    name: z.string().trim().min(1, "Name is required"),
    email: z.email({ message: "Invalid email address" }),
    password: z.string().trim().min(6, "Password must be at least 6 characters long")
})

export const LoginSchema = z.object({
    email: z.email({ message: "Invalid email address" }),
    password: z.string().trim().min(6, "Password must be at least 6 characters long")
})

export type RegistrationInput = z.infer<typeof RegistrationSchema>
export type LoginInput = z.infer<typeof LoginSchema>