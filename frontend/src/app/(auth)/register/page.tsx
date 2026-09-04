"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { useRouter } from "next/navigation";
import * as z from "zod";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { authClient } from "@/lib/auth-client";

export const authSchema = z.object({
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
  passwordConfirm: z
    .string()
    .trim()
    .min(3, "Password must be at least 3 characters.")
    .max(255, "Password must be at most 255 characters."),
});

const formSchema = authSchema.refine(
  (data) => data.password == data.passwordConfirm,
  {
    error: "Passwords don't match",
    path: ["passwordConfirm"],
  },
);

export default function RegisterForm() {
  const router = useRouter();
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      fullName: "",
      name: "",
      email: "",
      password: "",
      passwordConfirm: "",
    },
  });

  async function onSubmit(formData: z.infer<typeof formSchema>) {
    console.log("Submitting form ", formData);
    // Excluir passwordConfirm!!
    // ¿Para qué necesitamos callbackURL?
    const { data, error } = await authClient.signUp.email({
      ...formData,
    });
    if (error) {
      console.log(error);
      return;
    }
    router.push("/");
  }

  return (
    <Card className="w-full sm:max-w-md">
      <CardHeader>
        <CardTitle>Register</CardTitle>
        <CardDescription>Create an account and blah blah blah</CardDescription>
      </CardHeader>
      <CardContent>
        <form id="register" onSubmit={form.handleSubmit(onSubmit)}>
          <FieldGroup>
            <Controller
              name="fullName"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="register-full_name">
                    Full name
                  </FieldLabel>
                  <Input
                    {...field}
                    id="register-full_name"
                    aria-invalid={fieldState.invalid}
                    placeholder="Enter your full name"
                    autoComplete="off"
                    autoFocus
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
            <Controller
              name="name"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="register-name">Username</FieldLabel>
                  <Input
                    {...field}
                    id="register-name"
                    aria-invalid={fieldState.invalid}
                    placeholder="Enter a username"
                    autoComplete="off"
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
            <Controller
              name="email"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="register-email">Email</FieldLabel>
                  <Input
                    {...field}
                    id="register-email"
                    type="email"
                    aria-invalid={fieldState.invalid}
                    placeholder="Enter an email"
                    autoComplete="off"
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
            <Controller
              name="password"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="register-password">Password</FieldLabel>
                  <Input
                    {...field}
                    id="register-password"
                    type="password"
                    aria-invalid={fieldState.invalid}
                    placeholder="Enter a password"
                    autoComplete="new-password"
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
            <Controller
              name="passwordConfirm"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="register-password-confirm">
                    Password
                  </FieldLabel>
                  <Input
                    {...field}
                    id="register-password-confirm"
                    type="password"
                    aria-invalid={fieldState.invalid}
                    placeholder="Repeat your password"
                    autoComplete="new-password"
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
          </FieldGroup>
        </form>
      </CardContent>
      <CardFooter>
        <Field orientation="horizontal">
          <Button type="button" variant="outline" onClick={() => form.reset()}>
            Reset
          </Button>
          <Button type="submit" form="register">
            Create account
          </Button>
        </Field>
      </CardFooter>
    </Card>
  );
}
