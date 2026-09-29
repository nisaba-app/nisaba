import * as z from "zod";

const authSchema = z.object({
  fullName: z.string().trim().nonempty().max(255),
  name: z.string().trim().nonempty().max(255),
  email: z.email().trim().nonempty().max(255),
  password: z.string().trim().min(3).max(255),
});

export const registerSchema = authSchema;
export const loginSchema = authSchema.pick({ email: true, password: true });
export const forgotPasswordSchema = authSchema.pick({ email: true });
export const resetPasswordSchema = authSchema.pick({ password: true });
