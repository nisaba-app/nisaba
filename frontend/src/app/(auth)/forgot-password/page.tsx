"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Field, FieldError, FieldGroup } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { authClient } from "@/lib/auth-client";
import { delay } from "@/lib/utils";
import { useSearchParams } from "next/navigation";
import { forgotPasswordSchema as formSchema } from "../auth-schema";

export default function ForgotPasswordForm() {
  const {
    formState: { isSubmitting, isSubmitSuccessful },
    ...form
  } = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: useSearchParams().get("email") || "",
    },
  });

  async function onSubmit(formData: z.infer<typeof formSchema>) {
    form.clearErrors();
    await delay();
    const { data, error } = await authClient.requestPasswordReset({
      ...formData,
      redirectTo: `http://localhost:3000/reset-password`,
    });
    if (error) {
      form.setError("email", { message: error.message || "Unexpected error" });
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
          <h2 className="text-xl text-center">Forgot your password?</h2>
        </CardTitle>
        <CardDescription className="text-center">
          Enter your email address and we will send you a reset link
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form id="forgot-password" onSubmit={form.handleSubmit(onSubmit)}>
          <FieldGroup>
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
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
          </FieldGroup>
        </form>
      </CardContent>
      <CardFooter>
        <Field>
          <Button type="submit" form="forgot-password" disabled={isSubmitting}>
            Send reset email
          </Button>
        </Field>
      </CardFooter>
    </Card>
  );
}
