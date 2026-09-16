"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { useSearchParams } from "next/navigation";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Field, FieldError, FieldGroup } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { authClient } from "@/lib/auth-client";
import Link from "next/link";
import { delay } from "@/lib/utils";
import { registerSchema as formSchema } from "../auth-schema";

export default function RegisterForm() {
  const searchParams = useSearchParams();
  const callbackURL = searchParams.get("redirect") || "/";
  const {
    formState: { isSubmitting, errors, isSubmitSuccessful },
    ...form
  } = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      fullName: "",
      name: "",
      email: "",
      password: "",
      //passwordConfirm: "",
    },
  });

  async function onSubmit(formData: z.infer<typeof formSchema>) {
    form.clearErrors();
    await delay();
    const { data, error } = await authClient.signUp.email({
      ...formData,
      callbackURL: `http://localhost:3000${callbackURL}`,
    });
    if (error) {
      form.setError("root.serverError", {
        message: error.message || "Unexpected error",
      });
    }
  }

  return (
    <Card className="w-full sm:max-w-md relative">
      {isSubmitSuccessful && (
        <CardContent className="absolute inset-0 bg-card flex justify-center items-center">
          <p>Check your email</p>
        </CardContent>
      )}
      <CardHeader>
        <CardTitle>
          <h2 className="text-center text-xl">Register</h2>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form id="register" onSubmit={form.handleSubmit(onSubmit)}>
          <FieldGroup>
            <Controller
              name="fullName"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  {/* <FieldLabel htmlFor="register-full_name">Full name</FieldLabel> */}
                  <Input
                    {...field}
                    id="register-full_name"
                    aria-invalid={fieldState.invalid}
                    placeholder="Full name"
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
                  {/* <FieldLabel htmlFor="register-name">Username</FieldLabel> */}
                  <Input
                    {...field}
                    id="register-name"
                    aria-invalid={fieldState.invalid}
                    placeholder="Username"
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
                  {/* <FieldLabel htmlFor="register-email">Email</FieldLabel> */}
                  <Input
                    {...field}
                    id="register-email"
                    type="email"
                    aria-invalid={fieldState.invalid}
                    placeholder="Email"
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
                  {/* <FieldLabel htmlFor="register-password">Password</FieldLabel> */}
                  <Input
                    {...field}
                    id="register-password"
                    type="password"
                    aria-invalid={fieldState.invalid}
                    placeholder="Password"
                    autoComplete="new-password"
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
            {/*             <Controller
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
            /> */}
            {errors?.root?.serverError.message && (
              <FieldError
                errors={[{ message: errors.root.serverError.message }]}
              />
            )}
            <Field>
              <Button
                type="submit"
                form="register"
                disabled={isSubmitting || isSubmitSuccessful}
              >
                Create account
              </Button>
            </Field>
          </FieldGroup>
        </form>
      </CardContent>
      <CardFooter className="flex flex-col justify-center">
        <p>
          Already have an account? <Link href="login">Sign in</Link>
        </p>
      </CardFooter>
    </Card>
  );
}
