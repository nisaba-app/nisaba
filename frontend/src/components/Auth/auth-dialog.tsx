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
import { authForms, FormState } from "./auth-forms";

export default function AuthDialog({
  trigger,
  onSubmitSuccessful,
}: {
  trigger: React.ReactElement;
  onSubmitSuccessful: () => void;
}) {
  const [form, setForm] = useState<FormState>("login");
  const [prop, setProp] = useState<string>("");
  const Form = authForms[form].form;

  return (
    <Dialog>
      <DialogTrigger render={trigger} />
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{authForms[form].title}</DialogTitle>
          <DialogDescription>{authForms[form].description}</DialogDescription>
        </DialogHeader>
        <Form
          onSubmitSuccessful={onSubmitSuccessful}
          setForm={setForm}
          setProp={setProp}
          prop={prop}
        />
        {authForms[form].footer && (
          <footer className="flex flex-col items-center">
            <p>{authForms[form].footer.title}</p>
            {authForms[form].footer.buttons.map((b) => (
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
