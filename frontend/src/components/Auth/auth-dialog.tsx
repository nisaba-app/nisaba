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
}: {
  trigger: React.ReactElement;
  //trigger: React.ComponentProps<typeof DialogTrigger>["render"];
}) {
  const [form, setForm] = useState<FormState>("login");
  return (
    <Dialog>
      <DialogTrigger render={trigger} />
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{authForms[form].title}</DialogTitle>
          <DialogDescription>{authForms[form].description}</DialogDescription>
        </DialogHeader>
        {authForms[form].form}
        <footer className="flex flex-col items-center">
          <p>{authForms[form].footerTitle}</p>
          {authForms[form].footerButtons.map((b) => (
            <Button
              key={b.label}
              variant="link"
              onClick={() => setForm(b.show)}
            >
              {b.label}
            </Button>
          ))}
        </footer>
      </DialogContent>
    </Dialog>
  );
}
