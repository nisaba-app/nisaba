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
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { authClient } from "@/lib/auth-client";
import { toast } from "@/components/ui/toast";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarImage } from "@/components/ui/avatar";
import { deleteAvatarByUserId } from "@/lib/fetch";
import { useState } from "react";

type FormValues = z.infer<typeof formSchema>;

export default function EditUserForm({
  user,
  closeDialog,
}: {
  user: User;
  closeDialog: (opts?: { refresh?: boolean }) => void;
}) {
  const {
    formState: { errors, dirtyFields, isDirty },
    ...form
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      fullName: user.fullName,
      name: user.name,
      email: user.email,
      emailVerified: user.emailVerified,
      role: roleSchema.catch("user").parse(user.role),
    },
  });

  const [avatar, setAvatar] = useState<User["image"]>(user.image);

  async function onSubmit(formData: FormValues) {
    if (!isDirty && avatar != user.image) {
      closeDialog({ refresh: true });
      toast.add({
        type: "success",
        title: "Saved",
        description: "Your changes have been saved",
      });
      return;
    }
    if (!isDirty) {
      closeDialog();
      toast.add({
        type: "warning",
        description: "No changes have been saved",
      });
      return;
    }
    const changedFormData = Object.fromEntries(
      Object.entries(formData).filter(([key]) => key in dirtyFields),
    );
    const { data, error } = await authClient.admin.updateUser({
      userId: user.id,
      data: changedFormData,
    });
    if (data) {
      closeDialog({ refresh: true });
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

  async function handleDeleteAvatar() {
    const { data, error } = await deleteAvatarByUserId(user.id);
    if (error) {
      form.setError("root.serverError", {
        message: error.message || "Unexpected error",
      });
    }
    if (data) {
      setAvatar(null);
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
                Role:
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

        <Field orientation="horizontal">
          <FieldLabel className="w-full">Avatar:</FieldLabel>
          {avatar ? (
            <div className="w-full flex justify-between items-center gap-2">
              <Avatar size="lg">
                <AvatarImage src={avatar} />
              </Avatar>
              <Button
                type="button"
                variant="destructive"
                onClick={handleDeleteAvatar}
              >
                Delete avatar
              </Button>
            </div>
          ) : (
            <p className="w-full">None</p>
          )}
        </Field>

        {errors?.root?.serverError.message && (
          <FieldError errors={[{ message: errors.root.serverError.message }]} />
        )}
      </FieldGroup>
    </form>
  );
}
