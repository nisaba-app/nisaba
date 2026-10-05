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
import { InputGroupAddon, InputGroupButton } from "@/components/ui/input-group";
import { authClient } from "@/lib/auth-client";
import { changePasswordSchema as formSchema } from "@/schemas";
import { toast } from "@/components/ui/toast";
import { useState } from "react";
import { ChevronDown, ChevronUp, EyeIcon, EyeOffIcon } from "lucide-react";
import InputPassword from "../Auth/input-password";

type FormSchema = z.infer<typeof formSchema>;
type FormField = keyof FormSchema;
type Field = { name: FormField; label: string; placeholder: string };
const fields: Field[] = [
  {
    name: "currentPassword",
    label: "Current password",
    placeholder: "Enter your current password",
  },
  {
    name: "newPassword",
    label: "New password",
    placeholder: "Enter your new password",
  },
];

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
          <FieldLabel htmlFor="password-placeholder">Password:</FieldLabel>
          <Button
            type="button"
            variant="outline"
            className="shrink-1 w-min"
            onClick={() => setIsEditing(!isEditing)}
          >
            <span>Change password </span>
            {isEditing ? <ChevronUp /> : <ChevronDown />}
          </Button>
        </div>

        {isEditing &&
          fields.map(({ name, label, placeholder }) => (
            <Controller
              key={name}
              name={name}
              control={form.control}
              render={({ field, fieldState }) => (
                <Field
                  data-invalid={fieldState.invalid}
                  className="flex sm:flex-row"
                >
                  <FieldLabel htmlFor={"password-" + name}>{label}:</FieldLabel>
                  <div className="flex flex-col gap-2">
                    <InputPassword
                      {...field}
                      id={"password-" + name}
                      aria-invalid={fieldState.invalid}
                      placeholder={placeholder}
                      autoComplete="off"
                    />
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </div>
                </Field>
              )}
            />
          ))}
        {isEditing && (
          <Field orientation="horizontal" className="justify-end">
            <Button type="submit" form="password-form" disabled={isSubmitting}>
              {isSubmitting ? "Saving..." : "Save changes"}
            </Button>
          </Field>
        )}
        {errors?.root?.serverError.message && (
          <FieldError errors={[{ message: errors.root.serverError.message }]} />
        )}
      </FieldGroup>
    </form>
  );
}

/* 


          <Field data-invalid={false} className="flex sm:flex-row">
            <FieldLabel htmlFor="password-placeholder">Password:</FieldLabel>
            <ButtonGroup>
              <InputGroup>
                <InputGroupInput
                  id="password-placeholder"
                  type="password"
                  defaultValue="*****"
                  placeholder="*****"
                  autoComplete="off"
                  readOnly={true}
                  disabled={true}
                />
                <InputGroupAddon align="inline-end">
                  <InputGroupButton
                    type="button"
                    size="icon-xs"
                    onClick={() => setIsEditing(true)}
                  >
                    <SquarePen />
                  </InputGroupButton>
                </InputGroupAddon>
              </InputGroup>
            </ButtonGroup>
          </Field>

*/
