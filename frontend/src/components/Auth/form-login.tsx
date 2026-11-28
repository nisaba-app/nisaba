"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldGroup } from "@/components/ui/field";
import InputEmail from "./input-email";
import { authClient } from "@/lib/auth-client";
import { loginSchema as formSchema } from "@/schemas";
import InputPassword from "./input-password";
import { Marker, MarkerContent } from "@/components/ui/marker";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Spinner } from "@/components/ui/spinner";
import { AuthFormProps } from "./auth-forms";

function ProviderLoginButton({
  provider,
  setRootError,
  children,
  ...props
}: {
  provider: "google" | "42";
  setRootError: (message?: string | undefined) => void;
} & React.ComponentProps<typeof Button>) {
  const [isLoading, setIsLoading] = useState(false);

  async function handleLogin() {
    setIsLoading(true);
    const { data, error } = await authClient.signIn.social({
      provider,
      callbackURL: `${window.location}`,
    });
    if (error) {
      setRootError(error.message);
    }
    setIsLoading(false);
  }

  return (
    <Button type="button" {...props} onClick={handleLogin}>
      {isLoading ? <Spinner /> : children}
    </Button>
  );
}

export default function LoginForm({
  setForm,
  onSubmitSuccessful,
}: AuthFormProps) {
  const router = useRouter();
  const {
    formState: { isSubmitting, errors },
    ...form
  } = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  function setRootError(message?: string) {
    form.setError("root.serverError", {
      message: message || "Unexpected error",
    });
  }

  async function onSubmit(formData: z.infer<typeof formSchema>) {
    form.clearErrors();

    const { data, error } = await authClient.signIn.email(formData);
    if (error) {
      setRootError(error.message);
      return;
    }

    // Usuario con 2FA: todavía no hay sesión, pasamos al paso 2 y salimos
    if (data && "twoFactorRedirect" in data && data.twoFactorRedirect) {
      setForm?.("two-factor-auth");
      return;
    }

    // Login completo (usuario sin 2FA)
    onSubmitSuccessful?.();
    router.refresh();
  }

  return (
    <form id="login" onSubmit={form.handleSubmit(onSubmit)}>
      <FieldGroup className="gap-3">
        <Controller
          name="email"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <InputEmail
                {...field}
                id="login-email"
                aria-invalid={fieldState.invalid}
                placeholder="Email"
                autoComplete="off"
                autoFocus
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
              <InputPassword
                {...field}
                id="login-password"
                aria-invalid={fieldState.invalid}
                placeholder="Password"
                autoComplete="off"
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
        {errors?.root?.serverError?.message && (
          <FieldError errors={[{ message: errors.root.serverError.message }]} />
        )}
        <Field>
          <Button type="submit" form="login" size="xl" disabled={isSubmitting}>
            {isSubmitting ? <Spinner /> : "Login"}
          </Button>
        </Field>
        <Marker variant="separator" className="my-2">
          <MarkerContent>or</MarkerContent>
        </Marker>
        <Field>
          <ProviderLoginButton
            provider="google"
            variant="outline"
            disabled={isSubmitting}
            setRootError={setRootError}
          >
            Continue with Google
          </ProviderLoginButton>
          <ProviderLoginButton
            provider="42"
            variant="outline"
            disabled={isSubmitting}
            setRootError={setRootError}
          >
            Continue with 42
          </ProviderLoginButton>
        </Field>
      </FieldGroup>
    </form>
  );
}
