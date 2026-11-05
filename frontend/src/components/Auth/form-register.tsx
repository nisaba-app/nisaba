"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldGroup } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { authClient } from "@/lib/auth-client";
import { delay } from "@/lib/utils";
import { registerSchema as formSchema } from "@/schemas";
import InputPassword from "./input-password";

export default function RegisterForm({
  onSubmitSuccessful,
}: {
  onSubmitSuccessful?: () => void;
}) {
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
    },
  });

  async function onSubmit(formData: z.infer<typeof formSchema>) {
    form.clearErrors();
    await delay();
    const { data, error } = await authClient.signUp.email({
      ...formData,
    });
    if (error) {
      form.setError("root.serverError", {
        message: error.message || "Unexpected error",
      });
      return;
    }
    onSubmitSuccessful && onSubmitSuccessful();
  }

  return (
    <form
      className="relative"
      id="register"
      onSubmit={form.handleSubmit(onSubmit)}
    >
      {isSubmitSuccessful && (
        <div className="absolute inset-0 bg-card flex justify-center items-center border border-red-500">
          <p>Check your email</p>
        </div>
      )}
      <FieldGroup>
        <Controller
          name="fullName"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <Input
                {...field}
                id="register-full_name"
                aria-invalid={fieldState.invalid}
                placeholder="Full name"
                autoComplete="off"
                autoFocus
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
        <Controller
          name="name"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <Input
                {...field}
                id="register-name"
                aria-invalid={fieldState.invalid}
                placeholder="Username"
                autoComplete="off"
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
        <Controller
          name="email"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <Input
                {...field}
                id="register-email"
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
                id="register-password"
                aria-invalid={fieldState.invalid}
                placeholder="Password"
                autoComplete="new-password"
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
        {errors?.root?.serverError.message && (
          <FieldError errors={[{ message: errors.root.serverError.message }]} />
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
  );
}
