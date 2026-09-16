import * as z from "zod";

const authSchema = z.object({
  fullName: z
    .string()
    .trim()
    .nonempty()
    .max(255, "Full name must be at most 255 characters."),
  name: z
    .string()
    .trim()
    .nonempty()
    .max(255, "Username must be at most 255 characters."),
  email: z
    .email()
    .trim()
    .nonempty()
    .max(255, "Email must be at most 255 characters."),
  password: z
    .string()
    .trim()
    .min(3, "Password must be at least 3 characters.")
    .max(255, "Password must be at most 255 characters."),
  /*   passwordConfirm: z
    .string()
    .trim()
    .min(3, "Password must be at least 3 characters.")
    .max(255, "Password must be at most 255 characters."), */
});

/* const registerSchema = authSchema.refine(
  (data) => data.password == data.passwordConfirm,
  {
    error: "Passwords don't match",
    path: ["passwordConfirm"],
  },
); */

const registerSchema = authSchema;
const loginSchema = authSchema.pick({ email: true, password: true });
const forgotPasswordSchema = authSchema.pick({ email: true });
const resetPasswordSchema = authSchema.pick({ password: true });

export {
  registerSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
};
