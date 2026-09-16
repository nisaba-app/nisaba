import type { Meta, StoryObj } from "@storybook/react";
import { FieldSet, Field, FieldLabel, FieldDescription, FieldError } from "./field";

const meta: Meta<typeof FieldSet> = {
  title: "shadcn/Field",
  component: FieldSet,
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    children: (
      <Field>
        <FieldLabel>Label</FieldLabel>
        <FieldDescription>Description</FieldDescription>
        <FieldError>Error message</FieldError>
      </Field>
    ),
  },
};
