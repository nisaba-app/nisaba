"use client";

import { DiscussionWithComments, User } from "@/types";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import * as z from "zod";
import { editDiscussionSchema as formSchema } from "@/schemas";
import {
  FieldGroup,
  Field,
  FieldError,
  FieldLabel,
} from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { useEffect, useId, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { editDiscussion } from "@/lib/fetch";
import { Input } from "../ui/input";
import { PencilLine } from "lucide-react";
import { useEscape } from "@/lib/hooks/use-key-down";

export default function EditTitleForm({
  discussion,
  children,
}: {
  discussion: DiscussionWithComments;
  children: React.ReactNode;
}) {
  const [isEditing, setIsEditing] = useState(false);
  useEscape(() => setIsEditing(false));
  const router = useRouter();
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: discussion.title,
    },
  });
  const formId = useId();
  const inputRef = useRef<HTMLInputElement | null>(null);

  // Explicit focus-on-open (instead of autoFocus) when editing starts.
  useEffect(() => {
    if (isEditing) inputRef.current?.focus();
  }, [isEditing]);

  async function onSubmit(formData: z.infer<typeof formSchema>) {
    const { data, error } = await editDiscussion(discussion.id, formData);
    if (data) {
      form.reset();
      router.refresh();
      setIsEditing(false);
    } else if (error) {
      form.setError("title", { message: error.message });
    }
  }

  if (!isEditing)
    return (
      <div className="border border-transparent rounded-xl flex justify-between items-center">
        {children}
        <Button
          size="icon"
          onClick={() => setIsEditing(!isEditing)}
          aria-label="Edit discussion title"
        >
          <PencilLine />
        </Button>
      </div>
    );

  return (
    <form
      id={formId}
      onSubmit={form.handleSubmit(onSubmit)}
      className="border rounded-xl focus-within:border-ring focus-within:ring-2 focus-within:ring-ring"
    >
      <FieldGroup className="flex flex-row justify-between gap-2">
        <Controller
          name="title"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={`${formId}-discussion`} className="sr-only">
                Discussion title
              </FieldLabel>
              <Input
                {...field}
                ref={(element) => {
                  field.ref(element);
                  inputRef.current = element;
                }}
                className="h-lh p-0 border-none focus-visible:ring-0 text-3xl md:text-3xl font-bold font-serif"
                id={`${formId}-discussion`}
                aria-invalid={fieldState.invalid}
                autoComplete="off"
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
        <Field
          orientation="horizontal"
          className="flex-0 flex gap-2 justify-end p-1"
        >
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => setIsEditing(false)}
          >
            Cancel
          </Button>
          <Button type="submit" size="sm" form={formId}>
            Save
          </Button>
        </Field>
      </FieldGroup>
    </form>
  );
}
