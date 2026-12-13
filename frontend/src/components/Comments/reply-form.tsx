"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import * as z from "zod";
import { Textarea } from "@/components/ui/textarea";
import { createCommentSchema as formSchema } from "@/schemas";
import {
  FieldGroup,
  Field,
  FieldError,
  FieldLabel,
} from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { useEffect, useId, useRef } from "react";
import { useRouter } from "next/navigation";
import { createComment } from "@/lib/fetch";
import { useEscape } from "@/lib/hooks/use-key-down";

export default function ReplyForm({
  discussionId,
  parentId = null,
  replyTo,
  handleCloseAction,
}: {
  discussionId: number | string;
  parentId?: number | null | string;
  replyTo?: string | null;
  handleCloseAction: () => void;
}) {
  const router = useRouter();
  const formId = useId();
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      content: "",
    },
  });
  useEscape(handleCloseAction);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  // Focus on mount; the form only appears after its trigger activates.
  useEffect(() => {
    textareaRef.current?.focus();
  }, []);

  async function onSubmit(formData: z.infer<typeof formSchema>) {
    const { data, error } = await createComment(
      discussionId,
      parentId,
      formData,
    );
    if (data) {
      form.reset();
      router.refresh();
      handleCloseAction();
    } else if (error) {
      form.setError("content", { message: error.message });
    }
  }

  return (
    <div className="w-full mt-4 border rounded-xl p-1 focus-within:border-ring focus-within:ring-2 focus-within:ring-ring">
      <form id={formId} onSubmit={form.handleSubmit(onSubmit)}>
        <FieldGroup>
          <Controller
            name="content"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={`${formId}-comment`} className="sr-only">
                  {replyTo ? `Reply to ${replyTo}` : "Your reply"}
                </FieldLabel>
                <Textarea
                  className="border-none focus-visible:ring-0"
                  {...field}
                  ref={(element) => {
                    field.ref(element);
                    textareaRef.current = element;
                  }}
                  id={`${formId}-comment`}
                  aria-invalid={fieldState.invalid}
                  placeholder={
                    replyTo ? `Reply to ${replyTo}` : "Join the conversation"
                  }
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
      <Field orientation="horizontal" className="flex gap-2 justify-end">
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={handleCloseAction}
        >
          Cancel
        </Button>
        <Button type="submit" size="sm" form={formId}>
          Comment
        </Button>
      </Field>
    </div>
  );
}
