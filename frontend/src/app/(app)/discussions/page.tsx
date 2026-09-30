"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import * as z from "zod";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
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

type DiscussionFormProps = {
  bookId: string;
};

const formSchema = z.object({
  title: z.string().trim().nonempty(),
  comment: z.string().trim().nonempty(),
});

export default function DiscussionForm() {
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      comment: "",
    },
  });

  async function onSubmit(formData: z.infer<typeof formSchema>) {
    console.log("Submitting new discussion ", formData);
    const { data, error } = await createDiscussion(Number(bookId), formData);
    if (data) console.log(data);
    if (error) console.log(error.message);
  }

  return (
    <Card className="w-full sm:max-w-md">
      <CardHeader>
        <CardTitle>Create discussion</CardTitle>
        <CardDescription>blah blah blah</CardDescription>
      </CardHeader>
      <CardContent>
        <form id="discussion" onSubmit={form.handleSubmit(onSubmit)}>
          <FieldGroup>
            <Controller
              name="title"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="discussion-title">Title</FieldLabel>
                  <Input
                    {...field}
                    id="discussion-title"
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
                  <FieldLabel htmlFor="discussion-comment">Comment</FieldLabel>
                  <Textarea
                    {...field}
                    id="discussion-comment"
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
          <Button type="submit" form="discussion">
            Publish
          </Button>
        </Field>
      </CardFooter>
    </Card>
  );
}
