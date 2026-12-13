import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { useState } from "react";
import AuthFormContent from "./auth-form-content";
import { FormState } from "./auth-forms";

export default function AuthDialog({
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
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      onOpenChangeComplete={(nextOpen) => {
        // Reset to the login form for the next open.
        if (!nextOpen) setForm("login");
      }}
    >
      {trigger && <DialogTrigger render={trigger} />}
      <DialogContent>
        <AuthFormContent
          form={form}
          setForm={setForm}
          prop={prop}
          setProp={setProp}
          onSubmitSuccessful={onSubmitSuccessful}
          renderHeader={(title, description) => (
            <DialogHeader>
              <DialogTitle>{title}</DialogTitle>
              <DialogDescription>{description}</DialogDescription>
            </DialogHeader>
          )}
        />
      </DialogContent>
    </Dialog>
  );
}
