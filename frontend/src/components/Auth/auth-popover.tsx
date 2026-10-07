import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover";
import LoginForm from "./form-login";
import { useState } from "react";
import RegisterForm from "./form-register";
import { User } from "lucide-react";
import ForgotPasswordForm from "./form-forgot-password";

type FormState = "login" | "register" | "forgot-password";

function LoginPopover({ setForm }: { setForm: (value: FormState) => void }) {
  return (
    <PopoverContent align="center">
      <PopoverHeader>
        <PopoverTitle>Sign in to Transcendence</PopoverTitle>
      </PopoverHeader>
      <LoginForm />
      <div className="flex flex-col items-center">
        <p>New to PAGE_TITLE?</p>
        <Button variant="link" onClick={() => setForm("register")}>
          Create an account
        </Button>
        <Button variant="link" onClick={() => setForm("forgot-password")}>
          Forgot password?
        </Button>
      </div>
    </PopoverContent>
  );
}

function RegisterPopover({ setForm }: { setForm: (value: FormState) => void }) {
  return (
    <PopoverContent align="center">
      <PopoverHeader>
        <PopoverTitle>Register</PopoverTitle>
      </PopoverHeader>
      <RegisterForm />
      <div className="flex flex-col items-center">
        <p>Already have an account?</p>
        <Button variant="link" onClick={() => setForm("login")}>
          Sign in
        </Button>
      </div>
    </PopoverContent>
  );
}

function ForgotPasswordPopover({
  setForm,
}: {
  setForm: (value: FormState) => void;
}) {
  return (
    <PopoverContent align="center">
      <PopoverHeader>
        <PopoverTitle>Forgot password?</PopoverTitle>
        <PopoverDescription>
          Enter your email address and we will send you a reset link
        </PopoverDescription>
      </PopoverHeader>
      <ForgotPasswordForm />
      <div className="flex justify-center items-center gap-2">
        <p>Already have an account?</p>
        <Button variant="link" onClick={() => setForm("login")}>
          Sign in
        </Button>
      </div>
    </PopoverContent>
  );
}

export default function AuthPopover() {
  const [form, setForm] = useState<FormState>("login");
  return (
    <Popover>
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
      {form == "login" && <LoginPopover setForm={setForm} />}
      {form == "register" && <RegisterPopover setForm={setForm} />}
      {form == "forgot-password" && <ForgotPasswordPopover setForm={setForm} />}
    </Popover>
  );
}
