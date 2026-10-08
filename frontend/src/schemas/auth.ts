import * as z from "zod";

const authSchema = z.object({
  fullName: z.string().trim().nonempty().max(255),
  name: z.string().trim().nonempty().max(255),
  email: z.email().trim().nonempty().max(255),
  password: z.string().trim().min(3).max(255),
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

export const roleSchema = z.enum(["admin", "user"]);

export const editUserSchema = authSchema
  .pick({ fullName: true, name: true, email: true })
  .extend({
    role: roleSchema,
    //image: z.string(),
    emailVerified: z.boolean(),
  });
