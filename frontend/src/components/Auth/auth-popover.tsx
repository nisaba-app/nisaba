import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useState } from "react";
import { User } from "lucide-react";
import { authForms, FormState } from "./auth-forms";
import { Spinner } from "../ui/spinner";
import { cn } from "cn";

export default function AuthPopover({ isPending }: { isPending: boolean }) {
  const [form, setForm] = useState<FormState>("login");
  const [prop, setProp] = useState<string>("");
  const Form = authForms[form].form;

  return (
    <Popover onOpenChangeComplete={() => setForm("login")}>
      <PopoverTrigger
        render={
          <Button
            disabled={isPending}
            size="icon-xl"
            className={cn(
              "rounded-sm",
              !isPending &&
                "desktop:w-auto desktop:px-4 desktop:gap-2 desktop:text-base",
            )}
            aria-label="Log in"
          >
            {isPending ? (
              <Spinner className="size-6" />
            ) : (
              <>
                <User className="size-4 desktop:hidden" />
                <span className="hidden desktop:inline">Log in</span>
              </>
            )}
          </Button>
        }
      />
      <PopoverContent align="center">
        <PopoverHeader>
          <PopoverTitle>{authForms[form].title}</PopoverTitle>
          <PopoverDescription>{authForms[form].description}</PopoverDescription>
        </PopoverHeader>
        <Form setForm={setForm} setProp={setProp} prop={prop} />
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
      </PopoverContent>
    </Popover>
  );
}
