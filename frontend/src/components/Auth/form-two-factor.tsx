"use client";

import { authClient } from "@/lib/auth-client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export default function TwoFactorForm() {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [useBackup, setBackup] = useState(false);
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(false);
  const [trustDevice, setTrustDevice] = useState(false);

  async function handleVerify(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(undefined);

    const { error } = useBackup
      ? await authClient.twoFactor.verifyBackupCode({ code })
      : await authClient.twoFactor.verifyTotp({ code, trustDevice: true });

    setLoading(false);
    if (error) return setError(error.message);
    router.push("/");
    router.refresh();
  }

  return (
    <form onSubmit={handleVerify} className="flex flex-col items-center gap-6">
      <h1 className="text-xl font-semibold text-center mb-6">
        Two step verification
      </h1>
      <p className="text-sm text-muted-foreground text-center">
        {useBackup
          ? "Introduce one of your backup codes."
          : "Introduce your app authentication code"}
      </p>
      <h2 className="text-xl flex-col text-center">
        <Input
          value={code}
          onChange={(e) => setCode(e.target.value)}
          inputMode={useBackup ? "text" : "numeric"}
          placeholder={useBackup ? "Back up code" : "123456"}
          autoFocus
        />
        <label className="flex items-center gap-2 text-sm mt-1">
          <input
            type="checkbox"
            checked={trustDevice}
            onChange={(e) => setTrustDevice(e.target.checked)}
          />
          Trust this device for 30 days
        </label>
      </h2>
      {error && <p className="text-sm text-red-500">{error}</p>}
      <Button type="submit" disabled={loading}>
        Verify
      </Button>
      <Button
        type="button"
        variant="link"
        onClick={() => setBackup(!useBackup)}
      >
        {useBackup ? "Use an authenticator app" : "Use a backup code"}
      </Button>
    </form>
  );
}
