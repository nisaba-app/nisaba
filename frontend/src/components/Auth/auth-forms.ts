import LoginForm from "./form-login";
import RegisterForm from "./form-register";
import ForgotPasswordForm from "./form-forgot-password";
import TwoFactorForm from "./form-two-factor";
import PostRegisterScreen from "./post-register-screen";
import PostForgotPasswordScreen from "./post-forgot-password-screen";

export type FormState =
  | "login"
  | "register"
  | "forgot-password"
  | "two-factor-auth"
  | "post-register"
  | "post-forgot-password";

export type AuthFormProps = {
  onSubmitSuccessful?: () => void;
  setForm?: (arg: FormState) => void;
  setProp?: (arg: string) => void;
  prop?: string;
};

type AuthData = {
  title: string;
  description?: string;
  form: React.ComponentType<AuthFormProps>;
  footer?: {
    title: string;
    buttons: { label: string; show: FormState }[];
  };
};

export const authForms: Record<FormState, AuthData> = {
  login: {
    title: `Sign in to ${process.env.NEXT_PUBLIC_PAGE_TITLE}`,
    form: LoginForm,
    footer: {
      title: `New to ${process.env.NEXT_PUBLIC_PAGE_TITLE}?`,
      buttons: [
        { label: "Create an account", show: "register" },
        { label: "Forgot password?", show: "forgot-password" },
      ],
    },
  },
  register: {
    title: "Register",
    form: RegisterForm,
    footer: {
      title: "Already have an account?",
      buttons: [{ label: "Sign in", show: "login" }],
    },
  },
  "post-register": {
    title: "Registration complete",
    form: PostRegisterScreen,
  },
  "forgot-password": {
    title: "Forgot password?",
    description: "Enter your email address and we will send you a reset link",
    form: ForgotPasswordForm,
    footer: {
      title: "Already have an account?",
      buttons: [{ label: "Sign in", show: "login" }],
    },
  },
  "post-forgot-password": {
    title: "Email sent",
    form: PostForgotPasswordScreen,
  },
  "two-factor-auth": {
    title: "Two step verification",
    form: TwoFactorForm,
  },
};
