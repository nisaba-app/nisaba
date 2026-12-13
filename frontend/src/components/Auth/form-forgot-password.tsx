"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import * as z from "zod";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import InputEmail from "./input-email";
import { authClient } from "@/lib/auth-client";
import { forgotPasswordSchema as formSchema } from "@/schemas";
import { useRef } from "react";
import { Button } from "../ui/button";
import { AuthFormProps } from "./auth-forms";

export default function ForgotPasswordForm({
  setProp,
  setForm,
}: AuthFormProps) {
  const {
    formState: { isSubmitting, isSubmitSuccessful },
    ...form
  } = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: "",
    },
  });

  // Pending: keep submit focusable (aria-disabled) and guard re-submits;
  // server errors are field-bound, so focus moves to the email field.
  const submittingRef = useRef(false);

  async function onSubmit(formData: z.infer<typeof formSchema>) {
    if (submittingRef.current) return;
    submittingRef.current = true;
    try {
      form.clearErrors();

      const { data, error } = await authClient.requestPasswordReset({
        ...formData,
        redirectTo: new URL(
          "/reset-password",
          window.location.origin,
        ).toString(),
      });
      if (data) {
        setProp && setProp(formData.email);
        setForm && setForm("post-forgot-password");
      } else if (error) {
        form.setError("email", {
          message: error.message || "Unexpected error",
        });
        form.setFocus("email");
      }
    } finally {
      submittingRef.current = false;
    }
  }

  // Standalone use has no parent to swap in the confirmation, so show it inline.
  if (isSubmitSuccessful && !setForm) {
    return (
      <p role="status" className="text-center text-sm">
        Email sent — check your inbox for a reset link.
      </p>
    );
  }

  // handleSubmit only stores the callback, so reading the ref is safe.
  // eslint-disable-next-line react-hooks/refs
  const handleFormSubmit = form.handleSubmit(onSubmit);

  return (
    <form className="relative" id="forgot-password" onSubmit={handleFormSubmit}>
      <FieldGroup className="gap-3">
        <Controller
          name="email"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="forgot-password-email" className="sr-only">
                Email
              </FieldLabel>
              <InputEmail
                {...field}
                id="forgot-password-email"
                aria-invalid={fieldState.invalid}
                placeholder="Email"
                autoComplete="off"
                autoFocus
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
        <Field>
          <Button
            type="submit"
            form="forgot-password"
            disabled={isSubmitting}
            focusableWhenDisabled
            className="aria-disabled:pointer-events-none aria-disabled:opacity-50"
          >
            Send reset email
          </Button>
        </Field>
      </FieldGroup>
    </form>
  );
}
