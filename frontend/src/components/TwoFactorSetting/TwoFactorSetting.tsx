"use client";

import { useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function TwoFactorSettings() {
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
    if (error) return setError(error.message);
    if (data.method !== "totp") {
      return setError("El método TOTP no está disponible");
    }
    setTotpURI(data.totpURI);
    setBackupCodes(data.backupCodes);
    setPassword("");
  }

  async function handleConfirm() {
    setError(undefined);
    const { error } = await authClient.twoFactor.verifyTotp({ code });
    if (error) return setError(error.message);
    setTotpURI(undefined); // Aquí se activa
    setCode("");
  }

  async function handleDisable() {
    setError(undefined);
    const { error } = await authClient.twoFactor.disable({ password });
    if (error) return setError(error.message);
    setPassword("");
    setBackupCodes([]);
  }

  return (
    <div className="flex max-w-sm flex-col gap-4">
      {error && <p className="text-sm text-red-500">{error}</p>}

      {/* Estado: desactivado y sin configuración en curso */}
      {!enabled && !totpURI && (
        <>
          <Input
            type="password"
            placeholder="Tu contraseña"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <Button onClick={handleEnable}>Activar 2FA</Button>
        </>
      )}

      {/* Estado: configuración en curso */}
      {totpURI && (
        <>
          <p className="text-sm">Escanea el QR con tu app autenticadora:</p>
          <QRCodeSVG value={totpURI} />
          <p className="text-sm">
            Guarda estos códigos de respaldo (solo se muestran ahora):
          </p>
          <pre className="rounded bg-muted p-2 text-xs">
            {backupCodes.join("\n")}
          </pre>
          <Input
            placeholder="Código de 6 dígitos"
            value={code}
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            onChange={(e) => setCode(e.target.value)}
          />
          <Button onClick={handleConfirm}>Confirmar y activar</Button>
        </>
      )}

      {/* Estado: activado */}
      {enabled && !totpURI && (
        <>
          <p className="text-sm">El 2FA está activado.</p>
          <Input
            type="password"
            placeholder="Tu contraseña"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <Button variant="destructive" onClick={handleDisable}>
            Desactivar 2FA
          </Button>
        </>
      )}
    </div>
  );
}
