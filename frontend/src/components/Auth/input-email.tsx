import { AtSignIcon } from "lucide-react";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "../ui/input-group";

export default function InputEmail({
  ...props
}: React.ComponentProps<"input">) {
  return (
    <InputGroup>
      <InputGroupAddon align="inline-start">
        <AtSignIcon aria-hidden="true" />
      </InputGroupAddon>
      <InputGroupInput type="email" {...props} />
    </InputGroup>
  );
}
