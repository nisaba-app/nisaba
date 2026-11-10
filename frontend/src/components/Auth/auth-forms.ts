import LoginForm from "./form-login";
import RegisterForm from "./form-register";
import ForgotPasswordForm from "./form-forgot-password";
import TwoFactorForm from "./form-two-factor";

export type FormState =
  "login" | "register" | "forgot-password" | "two-factor-auth";

type AuthFormProps = {
  onSubmitSuccessful?: () => void;
  setForm?: (arg: FormState) => void;
};

type AuthData = {
  title: string;
  description?: string;
  form: React.ComponentType<AuthFormProps>;
  footerTitle: string;
  footerButtons: { label: string; show: FormState }[];
};

export const authForms: Record<FormState, AuthData> = {
  login: {
    title: "Sign in to Transcendence",
    form: LoginForm,
    footerTitle: "New to Transcendence?",
    footerButtons: [
      { label: "Create an account", show: "register" },
      { label: "Forgot password?", show: "forgot-password" },
    ],
  },
  register: {
    title: "Register",
    form: RegisterForm,
    footerTitle: "Already have an account?",
    footerButtons: [{ label: "Sign in", show: "login" }],
  },
  "forgot-password": {
    title: "Forgot password?",
    description: "Enter your email address and we will send you a reset link",
    form: ForgotPasswordForm,
    footerTitle: "Already have an account?",
    footerButtons: [{ label: "Sign in", show: "login" }],
  },
  "two-factor-auth": {
    title: "Two step verification",
    form: TwoFactorForm,
    footerTitle: "",
    footerButtons: [],
  },
};
