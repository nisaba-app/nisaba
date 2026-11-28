import { useState } from "react";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "../ui/input-group";
import { EyeIcon, EyeOffIcon, LockKeyholeIcon } from "lucide-react";

export default function InputPassword({
  ...props
}: React.ComponentProps<"input">) {
  const [showPassword, setShowPassword] = useState<boolean>(false);

  return (
    <InputGroup>
      <InputGroupAddon align="inline-start">
        <LockKeyholeIcon aria-hidden="true" />
      </InputGroupAddon>
      <InputGroupInput type={showPassword ? "text" : "password"} {...props} />
      <InputGroupAddon align="inline-end">
        <InputGroupButton
          size="icon-xs"
          onClick={() => setShowPassword(!showPassword)}
          aria-label={showPassword ? "Hide password" : "Show password"}
        >
          {showPassword ? <EyeOffIcon /> : <EyeIcon />}
        </InputGroupButton>
      </InputGroupAddon>
    </InputGroup>
  );
}
