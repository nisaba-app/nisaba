import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useEffect, useState } from "react";
import { User } from "lucide-react";
import { authForms, FormState } from "./auth-forms";

export default function AuthPopover() {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<FormState>("login");
  const Form = authForms[form].form;

  // Al abrir, siempre empezamos desde el login
  function handleOpenChange(next: boolean) {
    if (!next && form === "two-factor-auth") return;
    if (next) setForm("login");
    setOpen(next);
  }

  useEffect(() => {
    console.log("AuthPopover mounted");
    return () => console.log("AuthPopover unmounted");
  }, []);

  function handleSuccess() {
    setOpen(false);
  }

  return (
    <Popover open={open} onOpenChange={handleOpenChange}>
      <PopoverTrigger
        render={
          <Button
            size="icon-xl"
            className="rounded-sm desktop:w-auto desktop:px-4 desktop:gap-2 desktop:text-base"
            aria-label="Log in"
          >
            <User className="size-4 desktop:hidden" />
            <span className="hidden desktop:inline">Log in</span>
          </Button>
        }
      />
      <PopoverContent align="center">
        <PopoverHeader>
          <PopoverTitle>{authForms[form].title}</PopoverTitle>
          <PopoverDescription>{authForms[form].description}</PopoverDescription>
        </PopoverHeader>
        <Form setForm={setForm} onSubmitSuccessful={handleSuccess} />
        <footer className="flex flex-col items-center">
          <p>{authForms[form].footerTitle}</p>
          {authForms[form].footerButtons.map((b) => (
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
      </PopoverContent>
    </Popover>
  );
}
