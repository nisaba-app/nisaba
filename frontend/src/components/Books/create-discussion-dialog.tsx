"use client";

import { useId, useState } from "react";
import { createDiscussionSchema as formSchema } from "@/schemas";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { MessageSquarePlus } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import AuthDialog from "../Auth/auth-dialog";
import { authClient } from "@/lib/auth-client";

// New-discussion flow for the book page: trigger button plus modal form.
export function CreateDiscussionDialog({
  onSubmit,
  className,
}: {
  onSubmit: (formData: z.infer<typeof formSchema>) => Promise<{
    error?: string;
  }>;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const formId = useId();
  // Full width on mobile; auto width once there is horizontal room (tablet+).
  const triggerClassName = cn("w-auto phone:w-full", className);
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: { title: "", comment: "" },
  });
  const { data: session, isPending: sessionPending } = authClient.useSession();
  const isLoggedIn = !sessionPending && Boolean(session?.user);

  async function handleSubmit(formData: z.infer<typeof formSchema>) {
    form.clearErrors();
    const { error } = await onSubmit(formData);
    if (error) {
      form.setError("root.serverError", {
        message: error || "Could not create the discussion",
      });
      return;
    }
    form.reset();
    setOpen(false);
    toast.add({
      type: "success",
      title: "Discussion created",
      description: formData.title,
    });
  }

  // Anonymous visitors get the auth dialog instead of the create form.
  if (!isLoggedIn) {
    return (
      <AuthDialog
        trigger={
          <Button size="xl" className={triggerClassName}>
            <MessageSquarePlus data-icon="inline-start" />
            New Discussion
          </Button>
        }
        onSubmitSuccessful={() => setOpen(true)}
      />
    );
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button size="xl" className={triggerClassName}>
            <MessageSquarePlus data-icon="inline-start" />
            New Discussion
          </Button>
        }
      />
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>New Discussion</DialogTitle>
          <DialogDescription>
            Start a new discussion about this book.
          </DialogDescription>
        </DialogHeader>
        <form id={formId} onSubmit={form.handleSubmit(handleSubmit)} noValidate>
          <FieldGroup>
            <Controller
              name="title"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={`${formId}-title`}>Title</FieldLabel>
                  <Input
                    {...field}
                    id={`${formId}-title`}
                    placeholder="Title"
                    autoComplete="off"
                    aria-invalid={fieldState.invalid}
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
            <Controller
              name="comment"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={`${formId}-comment`}>Comment</FieldLabel>
                  <Textarea
                    {...field}
                    id={`${formId}-comment`}
                    placeholder="Comment"
                    autoComplete="off"
                    aria-invalid={fieldState.invalid}
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
            {form.formState.errors.root?.serverError?.message && (
              <FieldError
                errors={[
                  {
                    message: form.formState.errors.root.serverError.message,
                  },
                ]}
              />
            )}
          </FieldGroup>
        </form>
        <DialogFooter className="-mx-6 -mb-6">
          <DialogClose
            render={
              <Button variant="outline" type="button">
                Cancel
              </Button>
            }
          />
          <Button
            type="submit"
            form={formId}
            disabled={form.formState.isSubmitting}
          >
            {form.formState.isSubmitting ? "Publishing..." : "Publish"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
