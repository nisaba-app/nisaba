"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { authClient } from "@/lib/auth-client";
import { resetPasswordSchema as formSchema } from "@/schemas";
import { useRef } from "react";
import Link from "next/link";
import InputPassword from "./input-password";
import { Check } from "lucide-react";

function PostResetPasswordScreen() {
  return (
    <Card className="w-full sm:max-w-md flex items-center">
      <p className="text-constructive animate-in zoom-in-90 slide-in-from-bottom-20 duration-300">
        <Check size={48} />
      </p>
      <CardContent className="bg-card flex justify-center items-center">
        <h1 className="text-xl text-center">Your password has been updated</h1>
        <p>
          <Link href="/">Go home</Link>
        </p>
      </CardContent>
    </Card>
  );
}

export default function ResetPasswordForm({ token }: { token: string }) {
  const {
    formState: { isSubmitting, isSubmitSuccessful },
    ...form
  } = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      password: "",
    },
  });

  // Pending: keep submit focusable (aria-disabled) and guard re-submits;
  // errors are bound to the password field, so focus moves to it.
  const submittingRef = useRef(false);

  async function onSubmit(formData: z.infer<typeof formSchema>) {
    if (submittingRef.current) return;
    submittingRef.current = true;
    try {
      form.clearErrors();
      if (!token) {
        form.setError("password", { message: "Invalid empty token" });
        form.setFocus("password");
        return;
      }
      const { data, error } = await authClient.resetPassword({
        newPassword: formData.password,
        token,
      });
      if (error) {
        form.setError("password", {
          message: error.message || "Unexpected error",
        });
        form.setFocus("password");
      }
    } finally {
      submittingRef.current = false;
    }
  }

  if (isSubmitSuccessful) return <PostResetPasswordScreen />;

  return (
    <Card className="w-full sm:max-w-md">
      <CardHeader>
        <CardTitle>
          <h1 className="text-xl text-center">Reset Password</h1>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {/* handleSubmit only stores the callback, so reading the ref is safe. */}
        {/* eslint-disable-next-line react-hooks/refs */}
        <form id="reset-password-form" onSubmit={form.handleSubmit(onSubmit)}>
          <FieldGroup className="gap-3">
            <Controller
              name="password"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="reset-password">New password</FieldLabel>
                  <InputPassword
                    {...field}
                    id="reset-password"
                    aria-invalid={fieldState.invalid}
                    placeholder="New password"
                    autoComplete="off"
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
            <Field>
              <Button
                type="submit"
                form="reset-password-form"
                disabled={isSubmitting}
                focusableWhenDisabled
                className="aria-disabled:pointer-events-none aria-disabled:opacity-50"
              >
                Reset password
              </Button>
            </Field>
          </FieldGroup>
        </form>
      </CardContent>
    </Card>
  );
}
