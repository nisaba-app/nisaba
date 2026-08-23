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
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { authClient } from "@/lib/auth-client";
import { authSchema } from "../register/page";

const formSchema = authSchema.pick({ password: true });

export default function ResetPasswordForm() {
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      password: "",
    },
  });

  // Obtiene parámetro 'token' de la URL, a lo mejor habría que usar un hook propio de Next.js
  // Si no hay token no se renderiza ningún formulario
  const token = new URLSearchParams(window.location.search).get("token");

  async function onSubmit(formData: z.infer<typeof formSchema>) {
    if (!token) {
      // Handle error ?????? ¿Qué habría que hacer exactamente?
      console.error("Error: no token");
      return;
    }
    console.log("Submitting form ", formData);
    const { data, error } = await authClient.resetPassword({
      newPassword: formData.password,
      token,
    });
    if (error) {
      console.log(error);
    }
  }

  return (
    <Card className="w-full sm:max-w-md">
      <CardHeader>
        <CardTitle>Reset Password</CardTitle>
        <CardDescription>blah blah blah</CardDescription>
      </CardHeader>
      <CardContent>
        <form id="reset-password-form" onSubmit={form.handleSubmit(onSubmit)}>
          <FieldGroup>
            <Controller
              name="password"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="reset-password">Password</FieldLabel>
                  <Input
                    {...field}
                    id="reset-password"
                    type="password"
                    aria-invalid={fieldState.invalid}
                    placeholder="Enter a password"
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
        <Field orientation="horizontal">
          <Button type="button" variant="outline" onClick={() => form.reset()}>
            Clear
          </Button>
          <Button type="submit" form="reset-password-form">
            Reset password
          </Button>
        </Field>
      </CardFooter>
    </Card>
  );
}
