"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm, useWatch } from "react-hook-form";
import { useSearchParams } from "next/navigation";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldSeparator,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { authClient } from "@/lib/auth-client";
import { loginSchema as formSchema } from "@/lib/auth-schema";
import { delay } from "@/lib/utils";

export default function LoginForm() {
  const searchParams = useSearchParams();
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
    });
    if (error) {
      form.setError("root.serverError", {
        message: error.message || "Unexpected error",
      });
    }
  }

  const email = useWatch({ control: form.control, name: "email" });

  return (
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
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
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
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
        {errors?.root?.serverError.message && (
          <FieldError errors={[{ message: errors.root.serverError.message }]} />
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
  );
}
