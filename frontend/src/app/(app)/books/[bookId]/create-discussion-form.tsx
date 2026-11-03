"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import * as z from "zod";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { createDiscussion } from "@/lib/fetch";
import { createDiscussionSchema as formSchema } from "@/schemas";
import { useId } from "react";
import { useRouter } from "next/navigation";

export default function CreateDiscussionForm({ bookId }: { bookId: string }) {
  const router = useRouter();
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      comment: "",
    },
  });

  async function onSubmit(formData: z.infer<typeof formSchema>) {
    const { data, error } = await createDiscussion(bookId, formData);
    if (data) {
      router.refresh();
    } else if (error)
      form.setError("root.serverError", { message: error.message });
  }

  const formId = useId();

  return (
    <Card className="w-full sm:max-w-md">
      <CardHeader>
        <CardTitle>Create discussion</CardTitle>
      </CardHeader>
      <CardContent>
        <form id={formId} onSubmit={form.handleSubmit(onSubmit)}>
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
                    type="text"
                    aria-invalid={fieldState.invalid}
                    placeholder="Enter a title"
                    autoComplete="off"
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
            {form.formState.errors?.root?.serverError.message && (
              <FieldError
                errors={[
                  { message: form.formState.errors.root.serverError.message },
                ]}
              />
            )}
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
      </CardFooter>
    </Card>
  );
}
