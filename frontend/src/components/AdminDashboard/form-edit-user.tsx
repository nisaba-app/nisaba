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
import { Input } from "@/components/ui/input";
import { editUserSchema as formSchema, roleSchema } from "@/schemas";
import { User } from "@/types";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { Switch } from "@/components/ui/switch";
import { authClient } from "@/lib/auth-client";

type FormValues = z.infer<typeof formSchema>;

export default function EditUserForm({
  user,
  closeDialog,
}: {
  user: User;
  closeDialog: (opts?: { refresh?: boolean }) => void;
}) {
  const {
    formState: { errors, dirtyFields },
    ...form
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      fullName: user.fullName,
      name: user.name,
      email: user.email,
      emailVerified: user.emailVerified,
      //image: user.image || undefined,
      role: roleSchema.catch("user").parse(user.role),
    },
  });

  async function onSubmit(formData: FormValues) {
    const changedFormData = Object.fromEntries(
      Object.entries(formData).filter(([key]) => key in dirtyFields),
    );
    const { data, error } = await authClient.admin.updateUser({
      userId: user.id,
      data: changedFormData,
    });
    if (error) {
      form.setError("root.serverError", {
        message: error.message || "Unexpected error",
      });
    } else {
      closeDialog({ refresh: true });
    }
  }

  return (
    <form id="edit-user" onSubmit={form.handleSubmit(onSubmit)}>
      <FieldGroup className="gap-3">
        <Controller
          name="fullName"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid} orientation="horizontal">
              <FieldLabel htmlFor="edit-user-fullName" className="w-full">
                Full name:
              </FieldLabel>
              <Input
                {...field}
                id="edit-user-fullName"
                type="text"
                aria-invalid={fieldState.invalid}
                autoComplete="off"
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        <Controller
          name="name"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid} orientation="horizontal">
              <FieldLabel htmlFor="edit-user-user-name" className="w-full">
                Username:
              </FieldLabel>
              <Input
                {...field}
                id="edit-user-name"
                type="text"
                aria-invalid={fieldState.invalid}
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
            <Field data-invalid={fieldState.invalid} orientation="horizontal">
              <FieldLabel htmlFor="edit-user-email" className="w-full">
                Email:
              </FieldLabel>
              <Input
                {...field}
                id="edit-user-email"
                type="email"
                aria-invalid={fieldState.invalid}
                autoComplete="off"
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        <Controller
          name="emailVerified"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field
              data-invalid={fieldState.invalid}
              orientation="horizontal"
              className="min-h-[1lh]"
            >
              <FieldLabel htmlFor="edit-user-email-verified" className="w-full">
                Verified:
              </FieldLabel>
              <div className="w-full">
                <Switch
                  id="edit-user-email-verified"
                  name={field.name}
                  checked={field.value}
                  onCheckedChange={field.onChange}
                  aria-invalid={fieldState.invalid}
                />
              </div>
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        <Controller
          name="role"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid} orientation="horizontal">
              <FieldLabel htmlFor="edit-user-role" className="w-full">
                Role
              </FieldLabel>
              <Select
                name={field.name}
                value={field.value}
                onValueChange={field.onChange}
              >
                <div className="w-full">
                  <SelectTrigger
                    id="edit-user-role"
                    className="w-full"
                    aria-invalid={fieldState.invalid}
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      <SelectItem value="user">user</SelectItem>
                      <SelectItem value="admin">admin</SelectItem>
                    </SelectGroup>
                  </SelectContent>
                </div>
              </Select>
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        {/* <Controller
          name="image"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="edit-user-image">Avatar URL:</FieldLabel>
              <Input
                {...field}
                id="edit-user-image"
                type="text"
                aria-invalid={fieldState.invalid}
                autoComplete="off"
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        /> */}

        {errors?.root?.serverError.message && (
          <FieldError errors={[{ message: errors.root.serverError.message }]} />
        )}
      </FieldGroup>
    </form>
  );
}
