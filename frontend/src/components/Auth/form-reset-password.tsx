"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldError, FieldGroup } from "@/components/ui/field";
import { authClient } from "@/lib/auth-client";
import { resetPasswordSchema as formSchema } from "@/schemas";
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
        <p>Your password has been updated</p>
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

  async function onSubmit(formData: z.infer<typeof formSchema>) {
    form.clearErrors();
    if (!token) {
      form.setError("password", { message: "Invalid empty token" });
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
    }
  }

  if (isSubmitSuccessful) return <PostResetPasswordScreen />;

  return (
    <Card className="w-full sm:max-w-md">
      <CardHeader>
        <CardTitle>
          <h2 className="text-xl text-center">Reset Password</h2>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form id="reset-password-form" onSubmit={form.handleSubmit(onSubmit)}>
          <FieldGroup className="gap-3">
            <Controller
              name="password"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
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
