"use client";

import { authClient } from "@/lib/auth-client";
import { useRef, useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Spinner } from "../ui/spinner";
import { AuthFormProps } from "./auth-forms";

export default function TwoFactorForm({ onSubmitSuccessful }: AuthFormProps) {
  const [code, setCode] = useState("");
  const [useBackup, setBackup] = useState(false);
  const [trustDevice, setTrustDevice] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | undefined>();

  // Pending: keep submit focusable (aria-disabled) and guard re-submits;
  // errors move focus back to the code input.
  const submittingRef = useRef(false);

  async function handleVerify(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    const trimmed = code.trim();
    if (submittingRef.current || !trimmed) return;
    submittingRef.current = true;
    setLoading(true);
    setError(undefined);

    try {
      const { error } = useBackup
        ? await authClient.twoFactor.verifyBackupCode({
            code: trimmed,
            trustDevice,
          })
        : await authClient.twoFactor.verifyTotp({
            code: trimmed,
            trustDevice,
          });

      if (error) {
        setError(error.message || "Invalid code");
        document.getElementById("two-factor-code")?.focus();
        return;
      }
      onSubmitSuccessful?.();
    } catch {
      setError("Unexpected error, try again");
      document.getElementById("two-factor-code")?.focus();
    } finally {
      submittingRef.current = false;
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleVerify} className="flex flex-col items-center gap-6">
      {/* No heading here: the dialog title already reads "Two step verification". */}
      <p className="text-sm text-muted-foreground text-center">
        {useBackup
          ? "Introduce one of your backup codes."
          : "Introduce your app authentication code"}
      </p>
      <div className="flex flex-col w-full">
        <label htmlFor="two-factor-code" className="sr-only">
          {useBackup ? "Backup code" : "Authentication code"}
        </label>
        <Input
          id="two-factor-code"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          type={useBackup ? "text" : "number"}
          inputMode={useBackup ? "text" : "numeric"}
          placeholder={useBackup ? "Backup code" : "123456"}
          autoComplete="one-time-code"
          autoFocus
        />
        <label className="flex items-center gap-2 text-sm mt-2">
          <input
            type="checkbox"
            checked={trustDevice}
            onChange={(e) => setTrustDevice(e.target.checked)}
          />
          Trust this device for 30 days
        </label>
      </div>
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      <Button
        type="submit"
        disabled={loading || !code.trim()}
        focusableWhenDisabled
        className="aria-disabled:pointer-events-none aria-disabled:opacity-50"
      >
        {loading ? <Spinner /> : "Verify"}
      </Button>
      <Button
        type="button"
        variant="link"
        onClick={() => {
          setBackup(!useBackup);
          setCode("");
          setError(undefined);
        }}
      >
        {useBackup ? "Use an authenticator app" : "Use a backup code"}
      </Button>
    </form>
  );
}
