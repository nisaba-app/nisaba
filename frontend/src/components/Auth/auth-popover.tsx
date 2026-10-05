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
import ForgotPasswordForm from "./form-forgot-password";

export default function AuthPopover() {
  const [form, setForm] = useState<"login" | "register" | "forgot-password">(
    "login",
  );
  return (
    <Popover>
      <PopoverTrigger
        render={
          <Button variant="outline" className="w-fit">
            Log in
          </Button>
        }
      />
      <PopoverContent align="center">
        <PopoverHeader>
          {form == "login" && (
            <PopoverTitle>Sign in to PAGE_TITLE</PopoverTitle>
          )}
          {form == "register" && <PopoverTitle>Register</PopoverTitle>}
          {form == "forgot-password" && (
            <>
              <PopoverTitle>Forgot password?</PopoverTitle>
              <PopoverDescription>
                Enter your email address and we will send you a reset link
              </PopoverDescription>
            </>
          )}
        </PopoverHeader>
        {form == "login" && <LoginForm />}
        {form == "register" && <RegisterForm />}
        {form == "forgot-password" && <ForgotPasswordForm />}

        <div className="flex flex-col justify-center gap-2">
          {form == "login" && (
            <>
              <p>
                New to PAGE_TITLE?{" "}
                <Button variant="link" onClick={() => setForm("register")}>
                  Create an account
                </Button>
              </p>
              <p>
                <Button
                  variant="link"
                  onClick={() => setForm("forgot-password")}
                >
                  Forgot password?
                </Button>
              </p>
            </>
          )}
          {form != "login" && (
            <p>
              Already have an account?{" "}
              <Button variant="link" onClick={() => setForm("login")}>
                Sign in
              </Button>
            </p>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}
