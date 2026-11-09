"use client";

import { authClient } from "@/lib/auth-client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

export default function TwoFactorForm({
  onSubmitSuccessful,
}: {
  onSubmitSuccessful?: () => void;
}) {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [useBackup, setBackup] = useState(false);
  const [trustDevice, setTrustDevice] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | undefined>();

  async function handleVerify(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(undefined);

    try {
      const trimmed = code.trim();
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
        return;
      }
      onSubmitSuccessful?.();
      router.refresh();
    } catch {
      setError("Unexpected error, try again");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleVerify} className="flex flex-col items-center gap-6">
      <h1 className="text-xl font-semibold text-center">
        Two step verification
      </h1>
      <p className="text-sm text-muted-foreground text-center">
        {useBackup
          ? "Introduce one of your backup codes."
          : "Introduce your app authentication code"}
      </p>
      <div className="flex flex-col w-full">
        <Input
          value={code}
          onChange={(e) => setCode(e.target.value)}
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
      {error && <p className="text-sm text-red-500">{error}</p>}
      <Button type="submit" disabled={loading || !code.trim()}>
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
