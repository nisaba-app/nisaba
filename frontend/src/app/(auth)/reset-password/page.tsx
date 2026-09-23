"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Field, FieldError, FieldGroup } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { authClient } from "@/lib/auth-client";
import { resetPasswordSchema as formSchema } from "@/lib/auth-schema";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { delay } from "@/lib/utils";

export default function ResetPasswordForm() {
  const token = useSearchParams().get("token") || undefined;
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
    await delay();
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

  return (
    <Card className="relative w-full sm:max-w-md">
      {isSubmitSuccessful && (
        <CardContent className="absolute inset-0 bg-card flex justify-center items-center">
          <p>Your password has been updated</p>
          <p>
            <Link href="/login">Login</Link>
          </p>
        </CardContent>
      )}
      <CardHeader>
        <CardTitle>
          <h2 className="text-xl text-center">Reset Password</h2>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form id="reset-password-form" onSubmit={form.handleSubmit(onSubmit)}>
          <FieldGroup>
            <Controller
              name="password"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  {/* <FieldLabel htmlFor="reset-password">Password</FieldLabel> */}
                  <Input
                    {...field}
                    id="reset-password"
                    type="password"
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
          </FieldGroup>
        </form>
      </CardContent>
      <CardFooter>
        <Field>
          <Button
            type="submit"
            form="reset-password-form"
            disabled={isSubmitting}
          >
            Reset password
          </Button>
        </Field>
      </CardFooter>
    </Card>
  );
}
