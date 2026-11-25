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
import { authClient } from "@/lib/auth-client";
import { changePasswordSchema as formSchema } from "@/schemas";
import { toast } from "@/components/ui/toast";
import { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import InputPassword from "../Auth/input-password";

type FormSchema = z.infer<typeof formSchema>;

export default function PasswordForm() {
  const {
    formState: { isSubmitting, errors },
    ...form
  } = useForm<FormSchema>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      currentPassword: "",
      newPassword: "",
    },
  });

  const [isEditing, setIsEditing] = useState<boolean>(false);

  async function onSubmit(formData: FormSchema) {
    form.clearErrors();
    const { data, error } = await authClient.changePassword({
      revokeOtherSessions: true,
      ...formData,
    });
    if (data) {
      toast.add({
        type: "success",
        title: "Changed password",
        description: "Your password has been changed",
      });
      setIsEditing(false);
      form.reset();
    }
    if (error) {
      form.setError("root.serverError", {
        message: error.message || "Unexpected error",
      });
    }
  }

  return (
    <form id="password-form" onSubmit={form.handleSubmit(onSubmit)}>
      <FieldGroup className="gap-4">
        <div className="flex sm:flex-row justify-between">
          <FieldLabel htmlFor="password-settings">Password:</FieldLabel>
          <Button
            id="password-settings"
            type="button"
            variant="outline"
            className="shrink w-min"
            onClick={() => setIsEditing(!isEditing)}
          >
            <span>Change password </span>
            {isEditing ? <ChevronUp /> : <ChevronDown />}
          </Button>
        </div>

        {isEditing && (
          <>
            <Controller
              name="currentPassword"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field
                  data-invalid={fieldState.invalid}
                  className="flex sm:flex-row"
                >
                  <FieldLabel htmlFor={"password-" + "currentPassword"}>
                    Current password:
                  </FieldLabel>
                  <div className="flex flex-col gap-2">
                    <InputPassword
                      {...field}
                      id={"password-" + "currentPassword"}
                      aria-invalid={fieldState.invalid}
                      placeholder="Enter your current password"
                      autoComplete="off"
                    />
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </div>
                </Field>
              )}
            />
            <Controller
              name="newPassword"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field
                  data-invalid={fieldState.invalid}
                  className="flex sm:flex-row"
                >
                  <FieldLabel htmlFor={"password-" + "newPassword"}>
                    New password:
                  </FieldLabel>
                  <div className="flex flex-col gap-2">
                    <InputPassword
                      {...field}
                      id={"password-" + "newPassword"}
                      aria-invalid={fieldState.invalid}
                      placeholder="Enter your new password"
                      autoComplete="off"
                    />
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                    {errors?.root?.serverError.message && (
                      <FieldError
                        errors={[{ message: errors.root.serverError.message }]}
                      />
                    )}
                  </div>
                </Field>
              )}
            />
          </>
        )}
        {isEditing && (
          <Field orientation="horizontal" className="justify-end">
            <Button type="submit" form="password-form" disabled={isSubmitting}>
              {isSubmitting ? "Saving..." : "Save changes"}
            </Button>
          </Field>
        )}
      </FieldGroup>
    </form>
  );
}
