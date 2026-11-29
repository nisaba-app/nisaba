import { Toggle } from "@/components/ui/toggle";
import { ToggleGroup } from "@/components/ui/toggle-group";
import type { FormState } from "./auth-forms";

export type AuthMode = Extract<FormState, "login" | "register">;

export function getAuthMode(form: FormState): AuthMode | null {
  return form === "login" || form === "register" ? form : null;
}

const SEGMENT_CLASS =
  "relative h-8 w-full rounded-sm px-3 font-medium hover:bg-muted/60 hover:text-foreground aria-pressed:font-semibold aria-pressed:bg-primary-solid aria-pressed:text-primary-solid-foreground aria-pressed:hover:bg-primary-solid-hover aria-pressed:hover:text-primary-solid-foreground aria-pressed:shadow-xs focus-visible:z-10 focus-visible:ring-2";

export default function AuthModeSwitch({
  mode,
  onModeChange,
}: {
  mode: AuthMode;
  onModeChange: (mode: AuthMode) => void;
}) {
  return (
    <ToggleGroup
      value={[mode]}
      onValueChange={([next]) => {
        if (next === "login" || next === "register") {
          onModeChange(next);
        }
      }}
      aria-label="Account mode"
      multiple={false}
      className="grid w-full grid-cols-2 items-stretch gap-0 rounded-md border border-border bg-muted p-0.5 shadow-xs dark:bg-background sm:gap-0"
    >
      <Toggle value="login" className={SEGMENT_CLASS}>
        Sign in
      </Toggle>
      <Toggle value="register" className={SEGMENT_CLASS}>
        Create account
      </Toggle>
    </ToggleGroup>
  );
}
