import { AuthFormProps } from "./auth-forms";

export default function PostForgotPasswordScreen({ prop }: AuthFormProps) {
  return (
    <div className="bg-card flex gap-4 flex-col justify-center items-center">
      <p>We have sent a link to {prop}</p>
    </div>
  );
}
