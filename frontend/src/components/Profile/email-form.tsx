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
import { changeEmailSchema as formSchema } from "@/schemas";
import { Save, SquarePen, Undo2 } from "lucide-react";
import { User } from "@/types";
import { useState } from "react";
import { toast } from "@/components/ui/toast";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";
import { ButtonGroup } from "@/components/ui/button-group";
import { Spinner } from "@/components/ui/spinner";
import { delay } from "@/lib/utils";

type FormSchema = z.infer<typeof formSchema>;

export default function EmailForm({ email }: Pick<User, "email">) {
  const {
    formState: { isSubmitting, errors, isDirty },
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
                <ButtonGroup className="w-full">
                  <InputGroup>
                    <InputGroupInput
                      {...field}
                      id="new-email"
                      type="email"
                      aria-invalid={fieldState.invalid}
                      autoComplete="off"
                      readOnly={!isEditing}
                      disabled={!isEditing}
                    />
                    <InputGroupAddon align="inline-end">
                      {isEditing ? (
                        <InputGroupButton
                          type="button"
                          size="icon-xs"
                          onClick={() => {
                            form.resetField(field.name);
                            setIsEditing(false);
                          }}
                        >
                          <Undo2 />
                        </InputGroupButton>
                      ) : (
                        <InputGroupButton
                          type="button"
                          size="icon-xs"
                          onClick={() => setIsEditing(true)}
                        >
                          <SquarePen />
                        </InputGroupButton>
                      )}
                    </InputGroupAddon>
                  </InputGroup>
                  {isEditing && (
                    <Button
                      type="submit"
                      form="email-form"
                      disabled={isSubmitting}
                      variant="outline"
                    >
                      {isSubmitting ? <Spinner /> : <Save />}
                    </Button>
                  )}
                </ButtonGroup>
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
