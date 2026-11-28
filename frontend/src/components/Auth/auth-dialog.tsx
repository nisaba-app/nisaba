import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { useState } from "react";
import AuthModeSwitch, { getAuthMode } from "./auth-mode-switch";
import { authForms, FormState } from "./auth-forms";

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
  const Form = authForms[form].form;
  const footer = authForms[form].footer;
  const authMode = getAuthMode(form);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {trigger && <DialogTrigger render={trigger} />}
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{authForms[form].title}</DialogTitle>
          <DialogDescription>{authForms[form].description}</DialogDescription>
        </DialogHeader>
        {authMode && <AuthModeSwitch mode={authMode} onModeChange={setForm} />}
        <Form
          onSubmitSuccessful={onSubmitSuccessful}
          setForm={setForm}
          setProp={setProp}
          prop={prop}
        />
        {footer && (
          <footer className="flex flex-col items-center gap-1">
            {footer.title && <p>{footer.title}</p>}
            {footer.buttons.map((b) => (
              <Button
                key={b.label}
                type="button"
                variant="link"
                onClick={() => setForm(b.show)}
              >
                {b.label}
              </Button>
            ))}
          </footer>
        )}
      </DialogContent>
    </Dialog>
  );
}
