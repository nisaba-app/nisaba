"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { useSearchParams } from "next/navigation";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldGroup } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { authClient } from "@/lib/auth-client";
import { delay } from "@/lib/utils";
import { registerSchema as formSchema } from "@/lib/auth-schema";

export default function RegisterForm() {
  const searchParams = useSearchParams();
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
      //passwordConfirm: "",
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
    }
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
              {/* <FieldLabel htmlFor="register-full_name">Full name</FieldLabel> */}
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
              {/* <FieldLabel htmlFor="register-name">Username</FieldLabel> */}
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
              {/* <FieldLabel htmlFor="register-email">Email</FieldLabel> */}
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
              {/* <FieldLabel htmlFor="register-password">Password</FieldLabel> */}
              <Input
                {...field}
                id="register-password"
                type="password"
                aria-invalid={fieldState.invalid}
                placeholder="Password"
                autoComplete="new-password"
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
        {/*             <Controller
              name="passwordConfirm"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="register-password-confirm">
                    Password
                  </FieldLabel>
                  <Input
                    {...field}
                    id="register-password-confirm"
                    type="password"
                    aria-invalid={fieldState.invalid}
                    placeholder="Repeat your password"
                    autoComplete="new-password"
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            /> */}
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
