"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { authClient } from "@/lib/auth-client";
import { registerSchema as formSchema } from "@/schemas";
import { useEffect, useRef } from "react";
import InputEmail from "./input-email";
import InputPassword from "./input-password";
import { AuthFormProps } from "./auth-forms";

export default function RegisterForm({ setForm, setProp }: AuthFormProps) {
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

  // Pending: keep submit focusable (aria-disabled) and guard re-submits;
  // root errors focus the alert (RHF focuses field errors itself).
  const submittingRef = useRef(false);
  const errorRef = useRef<HTMLDivElement>(null);
  const rootError = errors?.root?.serverError?.message;
  useEffect(() => {
    if (rootError) errorRef.current?.focus();
  }, [rootError]);

  async function onSubmit(formData: z.infer<typeof formSchema>) {
    if (submittingRef.current) return;
    submittingRef.current = true;
    try {
      form.clearErrors();
      const { data, error } = await authClient.signUp.email({
        ...formData,
        callbackURL: location.href,
      });
      if (data) {
        setProp && setProp(formData.fullName);
        setForm && setForm("post-register");
      } else if (error) {
        form.setError("root.serverError", {
          message: error.message || "Unexpected error",
        });
        return;
      }
    } finally {
      submittingRef.current = false;
    }
  }

  return (
    // handleSubmit only stores the callback, so reading the ref is safe.
    // eslint-disable-next-line react-hooks/refs
    <form id="register" onSubmit={form.handleSubmit(onSubmit)}>
      <FieldGroup className="gap-3">
        <Controller
          name="fullName"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="register-full_name" className="sr-only">
                Full name
              </FieldLabel>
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
              <FieldLabel htmlFor="register-name" className="sr-only">
                Username
              </FieldLabel>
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
              <FieldLabel htmlFor="register-email" className="sr-only">
                Email
              </FieldLabel>
              <InputEmail
                {...field}
                id="register-email"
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
              <FieldLabel htmlFor="register-password" className="sr-only">
                Password
              </FieldLabel>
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
          <FieldError
            ref={errorRef}
            tabIndex={-1}
            className="rounded-sm focus-visible:outline-2 focus-visible:outline-ring"
            errors={[{ message: errors.root.serverError.message }]}
          />
        )}
        <Field>
          <Button
            type="submit"
            form="register"
            size="xl"
            disabled={isSubmitting || isSubmitSuccessful}
            focusableWhenDisabled
            className="aria-disabled:pointer-events-none aria-disabled:opacity-50"
          >
            Create account
          </Button>
        </Field>
      </FieldGroup>
    </form>
  );
}
