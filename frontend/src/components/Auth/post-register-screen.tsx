"use client";

import { Check } from "lucide-react";
import { AuthFormProps } from "./auth-forms";

export default function PostRegisterScreen({ prop }: AuthFormProps) {
  return (
    <div className="bg-card flex gap-4 flex-col justify-center items-center">
      <p className="text-constructive animate-in zoom-in-90 slide-in-from-bottom-20 duration-300">
        <Check size={48} />
      </p>
      <p className="text-xl">
        Welcome
        {prop && `, ${prop}`}!
      </p>
      <p>Check your inbox to verify your email.</p>
    </div>
  );
}
