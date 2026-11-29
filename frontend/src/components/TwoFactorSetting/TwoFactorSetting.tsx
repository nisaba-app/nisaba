"use client";

import { useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function TwoFactorSettings() {
  const { data: session } = authClient.useSession();
  const enabled = session?.user.twoFactorEnabled;

  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [totpURI, setTotpURI] = useState<string>();
  const [backupCodes, setBackupCodes] = useState<string[]>([]);
  const [error, setError] = useState<string>();

  async function handleEnable() {
    setError(undefined);
    const { data, error } = await authClient.twoFactor.enable({ password });
    if (error) return setError(error.message || "Unexpected error");
    if (data.method !== "totp") {
      return setError("The TOTP method is not available");
    }
    setTotpURI(data.totpURI);
    setBackupCodes(data.backupCodes);
    setPassword("");
  }

  async function handleConfirm() {
    setError(undefined);
    const { error } = await authClient.twoFactor.verifyTotp({ code });
    if (error) return setError(error.message || "Unexpected error");
    setTotpURI(undefined); // Aquí se activa
    setCode("");
    await authClient.getSession({ query: { disableCookieCache: true } }); // Forzamos refrescar al final porque authClient.useSession() es una caché del cliente.
  }

  async function handleDisable() {
    setError(undefined);
    const { error } = await authClient.twoFactor.disable({ password });
    if (error) return setError(error.message || "Unexpected error");
    setPassword("");
    setBackupCodes([]);
    await authClient.getSession({ query: { disableCookieCache: true } });
  }

  return (
    <div className="flex max-w-sm flex-col gap-4">
      {error && <p className="text-sm text-destructive">{error}</p>}

      {/* Estado: desactivado y sin configuración en curso */}
      {!enabled && !totpURI && (
        <>
          <Input
            type="password"
            placeholder="Your password"
            aria-label="Your password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <Button onClick={handleEnable}>Enable 2FA</Button>
        </>
      )}

      {/* Estado: configuración en curso */}
      {totpURI && (
        <>
          <p className="text-sm">
            Scan the QR code with your authenticator app:
          </p>
          <QRCodeSVG value={totpURI} />
          <p className="text-sm">
            Save these backup codes (they are only shown now):
          </p>
          <pre className="rounded bg-muted p-2 text-xs">
            {backupCodes.join("\n")}
          </pre>
          <Input
            placeholder="6-digit code"
            value={code}
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            onChange={(e) => setCode(e.target.value)}
          />
          <Button onClick={handleConfirm}>Confirm and activate</Button>
        </>
      )}

      {/* Estado: activado */}
      {enabled && !totpURI && (
        <>
          <p className="text-sm">2FA is enabled.</p>
          {backupCodes.length > 0 && (
            <>
              <p className="text-sm">
                Save these backup codes. They will not be shown again:
              </p>
              <pre className="rounded bg-muted p-2 text-xs">
                {backupCodes.join("\n")}
              </pre>
              <Button variant="outline" onClick={() => setBackupCodes([])}>
                I have already saved them.
              </Button>
            </>
          )}
          <Input
            type="password"
            placeholder="Your password"
            aria-label="Your password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <Button variant="destructive" onClick={handleDisable}>
            Disable 2FA
          </Button>
        </>
      )}
    </div>
  );
}
