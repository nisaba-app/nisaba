"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import InputEmail from "./input-email";
import { authClient } from "@/lib/auth-client";
import { loginSchema as formSchema } from "@/schemas";
import InputPassword from "./input-password";
import { Marker, MarkerContent } from "@/components/ui/marker";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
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
    if (isLoading) return;
    setIsLoading(true);
    // Return to current page incl. query, minus ?error=… (trips CRS 932190).
    const callback = new URL(window.location.href);
    callback.searchParams.delete("error");
    const { error } = await authClient.signIn.social({
      provider,
      callbackURL: callback.href,
    });
    if (error) {
      setRootError(error.message);
      setIsLoading(false);
    }
    // Success redirects to the provider: keep the spinner until navigation.
  }

  return (
    <Button
      type="button"
      {...props}
      disabled={isLoading || props.disabled}
      aria-busy={isLoading}
      onClick={handleLogin}
    >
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

  // Pending: keep submit focusable (aria-disabled) — native disabled drops
  // focus to <body>. Root errors move focus to the alert below.
  const submittingRef = useRef(false);
  const errorRef = useRef<HTMLDivElement>(null);
  const rootError = errors?.root?.serverError?.message;
  useEffect(() => {
    if (rootError) errorRef.current?.focus();
  }, [rootError]);

  async function onSubmit(formData: z.infer<typeof formSchema>) {
    if (submittingRef.current) return;
    submittingRef.current = true;
    try {
      form.clearErrors();

      const { data, error } = await authClient.signIn.email(formData);
      if (error) {
        setRootError(error.message);
        return;
      }
      if (data && "twoFactorRedirect" in data && data.twoFactorRedirect) {
        setForm?.("two-factor-auth");
        return;
      }
      onSubmitSuccessful?.();
      router.refresh();
    } finally {
      submittingRef.current = false;
    }
  }

  return (
    // handleSubmit only stores the callback, so reading the ref is safe.
    // eslint-disable-next-line react-hooks/refs
    <form id="login" onSubmit={form.handleSubmit(onSubmit)}>
      <FieldGroup className="gap-3">
        <Controller
          name="email"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="login-email" className="sr-only">
                Email
              </FieldLabel>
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
              <FieldLabel htmlFor="login-password" className="sr-only">
                Password
              </FieldLabel>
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
          <FieldError
            ref={errorRef}
            tabIndex={-1}
            className="rounded-sm focus-visible:outline-2 focus-visible:outline-ring"
            errors={[{ message: errors.root.serverError.message }]}
          />
        )}
        <Field>
          <Button
            type="submit"
            form="login"
            size="xl"
            disabled={isSubmitting}
            focusableWhenDisabled
            className="aria-disabled:pointer-events-none aria-disabled:opacity-50"
          >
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
