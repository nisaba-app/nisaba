"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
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
import { loginSchema as formSchema } from "@/schemas";
import { delay } from "@/lib/utils";
import InputPassword from "./input-password";
import { Marker, MarkerContent } from "@/components/ui/marker";

export default function LoginForm() {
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

  return (
    <form id="login" onSubmit={form.handleSubmit(onSubmit)}>
      <FieldGroup>
        <Controller
          name="email"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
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
              <InputPassword
                {...field}
                id="login-password"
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
        <Marker variant="separator">
          <MarkerContent>or</MarkerContent>
        </Marker>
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
