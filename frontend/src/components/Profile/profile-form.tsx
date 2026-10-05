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
import { editProfileSchema as formSchema } from "@/schemas";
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
import { delay } from "@/lib/utils";
import { Spinner } from "@/components/ui/spinner";

type FormSchema = z.infer<typeof formSchema>;
type FormField = keyof FormSchema;
type Field = { name: FormField; label: string };
const fields: Field[] = [
  { name: "fullName", label: "Full name" },
  { name: "name", label: "Username" },
];

export default function ProfileForm({ user }: { user: User }) {
  const {
    formState: { isSubmitting, errors, isDirty },
    ...form
  } = useForm<FormSchema>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      fullName: user.fullName,
      name: user.name,
    },
  });

  const [isEditing, setIsEditing] = useState<FormField | "">("");

  async function onSubmit(formData: FormSchema) {
    form.clearErrors();
    if (!isDirty) {
      toast.add({
        type: "warning",
        description: "No changes have been saved",
      });
      setIsEditing("");
      return;
    }
    const { data, error } = await authClient.updateUser({
      ...formData,
    });
    await delay();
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
    setIsEditing("");
  }

  return (
    <form id="profile-form" onSubmit={form.handleSubmit(onSubmit)}>
      <FieldGroup className="gap-8">
        {fields.map(({ name, label }) => (
          <Controller
            key={name}
            name={name}
            control={form.control}
            render={({ field, fieldState }) => (
              <Field
                data-invalid={fieldState.invalid}
                className="flex sm:flex-row"
              >
                <FieldLabel htmlFor={"profile-" + name}>{label}:</FieldLabel>
                <div className="flex flex-col gap-2">
                  <ButtonGroup className="w-full">
                    <InputGroup>
                      <InputGroupInput
                        {...field}
                        id={"profile-" + name}
                        type="text"
                        aria-invalid={fieldState.invalid}
                        autoComplete="off"
                        readOnly={isEditing != field.name}
                        disabled={isEditing != field.name}
                      />
                      <InputGroupAddon align="inline-end">
                        {isEditing == field.name ? (
                          <InputGroupButton
                            type="button"
                            size="icon-xs"
                            onClick={() => {
                              form.resetField(field.name);
                              setIsEditing("");
                            }}
                          >
                            <Undo2 />
                          </InputGroupButton>
                        ) : (
                          <InputGroupButton
                            type="button"
                            size="icon-xs"
                            onClick={() => setIsEditing(field.name)}
                          >
                            <SquarePen />
                          </InputGroupButton>
                        )}
                      </InputGroupAddon>
                    </InputGroup>
                    {isEditing == field.name && (
                      <Button
                        type="submit"
                        form="profile-form"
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
        ))}
        {errors?.root?.serverError.message && (
          <FieldError errors={[{ message: errors.root.serverError.message }]} />
        )}
      </FieldGroup>
    </form>
  );
}
