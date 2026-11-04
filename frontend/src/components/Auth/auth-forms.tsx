import LoginForm from "./form-login";
import RegisterForm from "./form-register";
import ForgotPasswordForm from "./form-forgot-password";

export type FormState = "login" | "register" | "forgot-password";

type AuthData = {
  title: string;
  description?: string;
  form: React.ReactNode;
  footerTitle: string;
  footerButtons: { label: string; show: FormState }[];
};

export const authForms: Record<FormState, AuthData> = {
  login: {
    title: "Sign in to Transcendence",
    form: <LoginForm />,
    footerTitle: "New to PAGE_TITLE?",
    footerButtons: [
      { label: "Create an account", show: "register" },
      { label: "Forgot password?", show: "forgot-password" },
    ],
  },
  register: {
    title: "Register",
    form: <RegisterForm />,
    footerTitle: "Already have an account?",
    footerButtons: [{ label: "Sign in", show: "login" }],
  },
  "forgot-password": {
    title: "Forgot password?",
    description: "Enter your email address and we will send you a reset link",
    form: <ForgotPasswordForm />,
    footerTitle: "Already have an account?",
    footerButtons: [{ label: "Sign in", show: "login" }],
  },
};
