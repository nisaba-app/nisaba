"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm, useWatch } from "react-hook-form";
import Link from "next/link";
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
import {
  Field,
  FieldError,
  FieldGroup,
  FieldSeparator,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { authClient } from "@/lib/auth-client";
import { loginSchema as formSchema } from "../auth-schema";
import { delay } from "@/lib/utils";

export default function LoginForm() {
  const searchParams = useSearchParams();
  const callbackURL = searchParams.get("redirect") || "/";
  const {
    formState: { isSubmitting, errors },
    ...form
  } = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  async function onSubmit(formData: z.infer<typeof formSchema>) {
    form.clearErrors();
    await delay();
    const { data, error } = await authClient.signIn.email({
      ...formData,
      callbackURL,
    });
    if (error) {
      form.setError("root.serverError", {
        message: error.message || "Unexpected error",
      });
    }
  }

  const email = useWatch({ control: form.control, name: "email" });

  return (
    <Card className="w-full sm:max-w-md">
      <CardHeader>
        <CardTitle>
          <h2 className="text-center text-xl">Sign in to PAGE_TITLE</h2>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form id="login" onSubmit={form.handleSubmit(onSubmit)}>
          <FieldGroup>
            <Controller
              name="email"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  {/* <FieldLabel htmlFor="login-email">Email address</FieldLabel> */}
                  <Input
                    {...field}
                    id="login-email"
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
                  {/* <FieldLabel htmlFor="login-password">Password</FieldLabel> */}
                  <Input
                    {...field}
                    id="login-password"
                    type="password"
                    aria-invalid={fieldState.invalid}
                    placeholder="Password"
                    autoComplete="off"
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
            {errors?.root?.serverError.message && (
              <FieldError
                errors={[{ message: errors.root.serverError.message }]}
              />
            )}
            <Field>
              <Button type="submit" form="login" disabled={isSubmitting}>
                {isSubmitting ? "Login in..." : "Login"}
              </Button>
            </Field>
            <FieldSeparator>or</FieldSeparator>
            <Field>
              <Button type="button" variant="outline" disabled={isSubmitting}>
                Continue with Google
              </Button>
              <Button type="button" variant="outline" disabled={isSubmitting}>
                Continue with 42
              </Button>
            </Field>
          </FieldGroup>
        </form>
      </CardContent>
      <CardFooter className="flex flex-col justify-center gap-2">
        <p>
          New to PAGE_TITLE? <Link href="register">Create an account</Link>
        </p>
        <p>
          <Link
            href={
              email
                ? `/forgot-password?email=${encodeURIComponent(email)}`
                : "/forgot-password"
            }
          >
            Forgot password?
          </Link>
        </p>
      </CardFooter>
    </Card>
  );
}
