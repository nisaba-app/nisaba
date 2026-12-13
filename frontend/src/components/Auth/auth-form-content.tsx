import { Button } from "@/components/ui/button";
import AuthModeSwitch, { getAuthMode } from "./auth-mode-switch";
import { authForms, FormState } from "./auth-forms";

/** Shared shell for the auth Dialog and Popover variants, so they cannot
 * drift. Wrappers own form state and reset it to "login" on close. */
export default function AuthFormContent({
  form,
  setForm,
  prop,
  setProp,
  onSubmitSuccessful,
  renderHeader,
}: {
  form: FormState;
  setForm: (form: FormState) => void;
  prop: string;
  setProp: (prop: string) => void;
  onSubmitSuccessful: () => void;
  renderHeader: (title: string, description?: string) => React.ReactNode;
}) {
  const Form = authForms[form].form;
  const footer = authForms[form].footer;
  const authMode = getAuthMode(form);

  return (
    <>
      {renderHeader(authForms[form].title, authForms[form].description)}
      {authMode && <AuthModeSwitch mode={authMode} onModeChange={setForm} />}
      <Form
        onSubmitSuccessful={onSubmitSuccessful}
        setForm={setForm}
        setProp={setProp}
        prop={prop}
      />
      {footer && (
        <footer className="flex flex-col items-center gap-1">
          {footer.title && <p>{footer.title}</p>}
          {footer.buttons.map((b) => (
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
    </>
  );
}
