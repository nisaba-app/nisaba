"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import * as z from "zod";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { authClient } from "@/lib/auth-client";
import { changeEmailSchema as formSchema } from "@/schemas";
import { User } from "@/types";
import { useState } from "react";
import { toast } from "@/components/ui/toast";
import { delay } from "@/lib/utils";
import InputEditable from "../Auth/input-editable";

type FormSchema = z.infer<typeof formSchema>;

export default function EmailForm({ email }: Pick<User, "email">) {
  const {
    formState: { isSubmitting, isSubmitSuccessful, errors, isDirty },
    ...form
  } = useForm<FormSchema>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      newEmail: email,
    },
  });

  const [isEditing, setIsEditing] = useState<boolean>(false);

  async function onSubmit(formData: FormSchema) {
    form.clearErrors();
    if (!isDirty) {
      toast.add({
        type: "warning",
        description: "No changes have been saved",
      });
      return;
    }
    await delay();
    const { data, error } = await authClient.changeEmail({
      ...formData,
    });
    if (data) {
      form.reset({ ...formData });
      toast.add({
        type: "success",
        title: "Saved",
        description: "Your changes have been saved",
      });
    }
    if (error) {
      form.setError("root.serverError", {
        message: error.message || "Unexpected error",
      });
    }
    setIsEditing(false);
  }

  return (
    <form id="email-form" onSubmit={form.handleSubmit(onSubmit)}>
      <FieldGroup>
        <Controller
          name="newEmail"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field
              data-invalid={fieldState.invalid}
              className="flex sm:flex-row"
            >
              <FieldLabel htmlFor="new-email">Email:</FieldLabel>
              <div className="flex flex-col gap-2">
                <InputEditable
                  {...field}
                  id="new-email"
                  type="email"
                  aria-invalid={fieldState.invalid}
                  autoComplete="off"
                  readOnly={!isEditing}
                  disabled={!isEditing}
                  field={field}
                  resetField={() => form.resetField(field.name)}
                  isSubmitting={isSubmitting}
                  isSubmitSuccessful={isSubmitSuccessful}
                />
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </div>
            </Field>
          )}
        />
        {errors?.root?.serverError.message && (
          <FieldError errors={[{ message: errors.root.serverError.message }]} />
        )}
      </FieldGroup>
    </form>
  );
}
