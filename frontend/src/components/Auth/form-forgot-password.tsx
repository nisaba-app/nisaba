"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import * as z from "zod";
import { Field, FieldError, FieldGroup } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { authClient } from "@/lib/auth-client";
import { forgotPasswordSchema as formSchema } from "@/schemas";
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

  async function onSubmit(formData: z.infer<typeof formSchema>) {
    form.clearErrors();

    const { data, error } = await authClient.requestPasswordReset({
      ...formData,
      redirectTo: new URL("/reset-password", window.location.origin).toString(),
    });
    if (data) {
      setProp && setProp(formData.email);
      setForm && setForm("post-forgot-password");
    } else if (error) {
      form.setError("email", { message: error.message || "Unexpected error" });
    }
  }

  return (
    <form
      className="relative"
      id="forgot-password"
      onSubmit={form.handleSubmit(onSubmit)}
    >
      <FieldGroup className="gap-3">
        <Controller
          name="email"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <Input
                {...field}
                id="forgot-password-email"
                type="email"
                aria-invalid={fieldState.invalid}
                placeholder="Email"
                autoComplete="off"
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
        <Field>
          <Button type="submit" form="forgot-password" disabled={isSubmitting}>
            Send reset email
          </Button>
        </Field>
      </FieldGroup>
    </form>
  );
}
