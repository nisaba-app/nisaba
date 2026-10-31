import * as z from "zod";
import {
  NAME_MAX_LENGTH,
  PASSWORD_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
  ROLES,
} from "../config";

const authSchema = z.object({
  fullName: z.string().trim().nonempty().max(NAME_MAX_LENGTH),
  name: z.string().trim().nonempty().max(NAME_MAX_LENGTH),
  email: z.email().trim().nonempty().max(NAME_MAX_LENGTH),
  password: z.string().trim().min(PASSWORD_MIN_LENGTH).max(PASSWORD_MAX_LENGTH),
});

export const changePasswordSchema = z
  .object({
    currentPassword: authSchema.shape.password,
    newPassword: authSchema.shape.password,
  })
  .refine((data) => data.newPassword !== data.currentPassword, {
    error: "Passwords are the same",
    path: ["newPassword"],
  });

export const changeEmailSchema = z.object({ newEmail: authSchema.shape.email });

export const registerSchema = authSchema;

export const loginSchema = authSchema.pick({ email: true, password: true });

export const forgotPasswordSchema = authSchema.pick({ email: true });

export const resetPasswordSchema = authSchema.pick({ password: true });

export const editProfileSchema = authSchema.pick({
  fullName: true,
  name: true,
});

export const roleSchema = z.enum(ROLES);

export const editUserSchema = authSchema
  .pick({ fullName: true, name: true, email: true })
  .extend({
    role: roleSchema,
    emailVerified: z.boolean(),
  });
