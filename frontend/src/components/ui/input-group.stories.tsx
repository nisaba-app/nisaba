import type { Meta, StoryObj } from "@storybook/react";
import { InputGroup } from "./input-group";

const meta: Meta<typeof InputGroup> = {
  title: "shadcn/InputGroup",
  component: InputGroup,
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    children: <input className="h-8 px-2 w-full border rounded" placeholder="Input" />,
  },
};
