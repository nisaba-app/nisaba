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

const formSchema = authSchema.pick({ email: true });

export default function RequestPasswordResetForm() {
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: "",
    },
  });

  async function onSubmit(formData: z.infer<typeof formSchema>) {
    console.log("Submitting form ", formData);
    const { data, error } = await authClient.requestPasswordReset({
      ...formData,
      redirectTo: "http://localhost:3000/reset-password",
    });
    if (error) {
      console.log(error);
    }
  }

  return (
    <Card className="w-full sm:max-w-md">
      <CardHeader>
        <CardTitle>Request Password Reset</CardTitle>
        <CardDescription>blah blah blah</CardDescription>
      </CardHeader>
      <CardContent>
        <form
          id="request-password-reset"
          onSubmit={form.handleSubmit(onSubmit)}
        >
          <FieldGroup>
            <Controller
              name="email"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="request-password-reset-email">
                    Email
                  </FieldLabel>
                  <Input
                    {...field}
                    id="request-password-reset-email"
                    type="email"
                    aria-invalid={fieldState.invalid}
                    placeholder="Enter an email"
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
          <Button type="submit" form="request-password-reset">
            Send reset password link
          </Button>
        </Field>
      </CardFooter>
    </Card>
  );
}
