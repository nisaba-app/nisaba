"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldGroup } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { authClient } from "@/lib/auth-client";
import { delay } from "@/lib/utils";
import { loginSchema as formSchema } from "@/schemas";
import InputPassword from "./input-password";
import { Marker, MarkerContent } from "@/components/ui/marker";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Spinner } from "@/components/ui/spinner";
import { FormState } from "./auth-forms";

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
}: {
  setForm?: (arg: FormState) => void;
  onSubmitSuccessful?: () => void;
}) {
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
    const { error } = await authClient.signIn.email(formData, {
      async onSuccess(context) {
        if (context.data.twoFactorRedirect) {
          const methods = context.data.twoFactorMethods;
        }
        if (setForm) setForm("two-factor-auth");
        await delay(8000);
      },
    });
    if (error) {
      setRootError(error.message);
      return;
    }
    //onSubmitSuccessful && onSubmitSuccessful();
    //router.refresh();
  }

  return (
    <form id="login" onSubmit={form.handleSubmit(onSubmit)}>
      <FieldGroup>
        <Controller
          name="email"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <Input
                {...field}
                id="login-email"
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
        {errors?.root?.serverError.message && (
          <FieldError errors={[{ message: errors.root.serverError.message }]} />
        )}
        <Field>
          <Button type="submit" form="login" disabled={isSubmitting}>
            {isSubmitting ? <Spinner /> : "Login"}
          </Button>
        </Field>
        <Marker variant="separator">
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
