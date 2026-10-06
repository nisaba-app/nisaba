"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import * as z from "zod";
import { Textarea } from "@/components/ui/textarea";
import {
  createComment,
  createCommentSchema as formSchema,
} from "@/schemas/comments";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import {
  FieldGroup,
  Field,
  FieldError,
  FieldLabel,
} from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { useId, useState } from "react";
import { useRouter } from "next/navigation";

export default function CreateCommentForm({
  discussionId,
  parentId = null,
  onSuccess,
}: {
  discussionId: number | string;
  parentId?: number | null | string;
  onSuccess?: () => void;
}) {
  const [response, setResponse] = useState<string>("");
  const router = useRouter();
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      content: "",
    },
  });

  async function onSubmit(formData: z.infer<typeof formSchema>) {
    console.log("Submitting new discussion ", formData);
    const { data, error } = await createComment(
      discussionId,
      parentId,
      formData,
    );
    if (data) {
      form.reset();
      router.refresh();
      onSuccess?.();
    } else if (error) {
      console.log(error.message);
      setResponse(JSON.stringify(error));
    }
  }

  const formId = useId();

  return (
    <Card className="w-full sm:max-w-md">
      <CardContent>
        <form id={formId} onSubmit={form.handleSubmit(onSubmit)}>
          <FieldGroup>
            <Controller
              name="content"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={`${formId}-comment`}>Comment</FieldLabel>
                  <Textarea
                    {...field}
                    id={`${formId}-comment`}
                    aria-invalid={fieldState.invalid}
                    placeholder="Type your comment"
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
      </CardContent>
      <CardFooter>
        <Field orientation="horizontal">
          <Button type="button" variant="outline" onClick={() => form.reset()}>
            Clear
          </Button>
          <Button type="submit" form={formId}>
            Publish
          </Button>
        </Field>
        {response && <p>{response}</p>}
      </CardFooter>
    </Card>
  );
}
