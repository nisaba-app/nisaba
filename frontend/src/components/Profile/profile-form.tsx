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
import { editProfileSchema as formSchema } from "@/schemas";
import { User } from "@/types";
import { toast } from "@/components/ui/toast";
import { delay } from "@/lib/utils";
import InputEditable from "../Auth/input-editable";

type FormSchema = z.infer<typeof formSchema>;

export default function ProfileForm({ user }: { user: User }) {
  const {
    formState: { isSubmitting, isSubmitSuccessful, errors, isDirty },
    ...form
  } = useForm<FormSchema>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      fullName: user.fullName,
      name: user.name,
    },
  });

  async function onSubmit(formData: FormSchema) {
    form.clearErrors();
    if (!isDirty) {
      toast.add({
        type: "warning",
        description: "No changes have been saved",
      });
      return;
    }
    const { data, error } = await authClient.updateUser({
      ...formData,
    });
    await delay();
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
  }

  return (
    <form id="profile-form" onSubmit={form.handleSubmit(onSubmit)}>
      <FieldGroup className="gap-2">
        <Controller
          name="fullName"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field
              data-invalid={fieldState.invalid}
              className="flex sm:flex-row"
            >
              <FieldLabel htmlFor="profile-fullName">Full name:</FieldLabel>
              <div className="flex flex-col gap-2">
                <InputEditable
                  id="profile-fullName"
                  type="text"
                  aria-invalid={fieldState.invalid}
                  autoComplete="off"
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
        <Controller
          name="name"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field
              data-invalid={fieldState.invalid}
              className="flex sm:flex-row"
            >
              <FieldLabel htmlFor="profile-name">Username:</FieldLabel>
              <div className="flex flex-col gap-2">
                <InputEditable
                  id="profile-name"
                  type="text"
                  aria-invalid={fieldState.invalid}
                  autoComplete="off"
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
