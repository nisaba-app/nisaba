import type { Meta, StoryObj } from "@storybook/react";
import { Button } from "../customSystem/Button";

const meta: Meta<typeof Button> = {
  title: "Components/Button",
  component: Button,
  tags: ["autodocs"],
  argTypes: {
    variant: {
      control: "select",
      options: [
        "primary",
        "secondary",
        "outline",
        "ghost",
        "destructive",
        "link",
      ],
    },
    size: {
      control: "select",
      options: ["sm", "md", "lg", "icon-sm", "icon-md", "icon-lg"],
    },
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = {
  args: { variant: "primary", size: "md", children: "Button" },
};

export const Secondary: Story = {
  args: { variant: "secondary", size: "md", children: "Button" },
};

export const Outline: Story = {
  args: { variant: "outline", size: "md", children: "Button" },
};

export const Ghost: Story = {
  args: { variant: "ghost", size: "md", children: "Button" },
};

export const Destructive: Story = {
  args: { variant: "destructive", size: "md", children: "Button" },
};

export const Link: Story = {
  args: { variant: "link", size: "md", children: "Button" },
};
