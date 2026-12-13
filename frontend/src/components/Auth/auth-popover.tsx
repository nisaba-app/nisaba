import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useState } from "react";
import { XIcon } from "lucide-react";
import AuthFormContent from "./auth-form-content";
import { FormState } from "./auth-forms";

/** Navbar auth popover: anchored, but modal="trap-focus" so Tab cannot
 * escape and focus returns to the trigger on close (F5). The Close button
 * inside the popup is what enables trapping. */
export default function AuthPopover({
  trigger,
  onSubmitSuccessful,
  open,
  onOpenChange,
}: {
  trigger?: React.ReactElement;
  onSubmitSuccessful: () => void;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}) {
  const [form, setForm] = useState<FormState>("login");
  const [prop, setProp] = useState<string>("");

  return (
    <Popover
      modal="trap-focus"
      open={open}
      onOpenChange={onOpenChange}
      onOpenChangeComplete={(nextOpen) => {
        // Reset to the login form for the next open.
        if (!nextOpen) setForm("login");
      }}
    >
      {trigger && <PopoverTrigger render={trigger} />}
      <PopoverContent
        align="end"
        sideOffset={4}
        className="relative w-[min(20rem,calc(100vw-2rem))]"
        // Focus the email field first, not the mode switch before it.
        initialFocus={() => document.getElementById("login-email") ?? true}
      >
        <AuthFormContent
          form={form}
          setForm={setForm}
          prop={prop}
          setProp={setProp}
          onSubmitSuccessful={onSubmitSuccessful}
          renderHeader={(title, description) => (
            <PopoverHeader className="pr-10">
              <PopoverTitle>{title}</PopoverTitle>
              <PopoverDescription>{description}</PopoverDescription>
            </PopoverHeader>
          )}
        />
        <PopoverClose
          render={
            <Button
              variant="ghost"
              className="absolute top-2 right-2"
              size="icon-sm"
            />
          }
        >
          <XIcon aria-hidden />
          <span className="sr-only">Close</span>
        </PopoverClose>
      </PopoverContent>
    </Popover>
  );
}
