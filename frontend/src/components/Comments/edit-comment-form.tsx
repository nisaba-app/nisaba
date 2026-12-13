"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import * as z from "zod";
import { Textarea } from "@/components/ui/textarea";
import { editCommentSchema as formSchema } from "@/schemas";
import {
  FieldGroup,
  Field,
  FieldError,
  FieldLabel,
} from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { useEffect, useId, useRef } from "react";
import { useRouter } from "next/navigation";
import { editComment } from "@/lib/fetch";
import { Comment } from "@/types";
import { useEscape } from "@/lib/hooks/use-key-down";

export default function EditCommentForm({
  comment,
  handleCloseAction,
}: {
  comment: Comment;
  handleCloseAction: () => void;
}) {
  const router = useRouter();
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      content: comment.content,
    },
  });
  const formId = useId();
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  useEscape(handleCloseAction);

  useEffect(() => {
    if (!textareaRef.current) return;
    // Focus explicitly on open; the form mounts after its Edit trigger.
    textareaRef.current.focus();
    const end = comment.content.length;
    textareaRef.current.setSelectionRange(end, end);
  }, []);

  async function onSubmit(formData: z.infer<typeof formSchema>) {
    const { data, error } = await editComment(comment.id, formData);
    if (data) {
      form.reset();
      router.refresh();
      handleCloseAction();
    } else if (error) {
      form.setError("content", { message: error.message });
    }
  }

  return (
    <div className="w-full border rounded-xl focus-within:border-ring focus-within:ring-2 focus-within:ring-ring">
      <form id={formId} onSubmit={form.handleSubmit(onSubmit)}>
        <FieldGroup>
          <Controller
            name="content"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={`${formId}-comment`} className="sr-only">
                  Edit comment
                </FieldLabel>
                <Textarea
                  {...field}
                  ref={(element) => {
                    field.ref(element);
                    textareaRef.current = element;
                  }}
                  className="border-none focus-visible:ring-0 text-inherit"
                  id={`${formId}-comment`}
                  aria-invalid={fieldState.invalid}
                  autoComplete="off"
                />
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />
        </FieldGroup>
      </form>
      <Field orientation="horizontal" className="flex gap-2 justify-end p-1">
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={handleCloseAction}
        >
          Cancel
        </Button>
        <Button type="submit" size="sm" form={formId}>
          Save
        </Button>
      </Field>
    </div>
  );
}
