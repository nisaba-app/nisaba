import { authClient } from "@/lib/auth-client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export default function TwoFactorPage() {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [useBackup, setBackup] = useState(false);
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(false);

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
  }

  return (
    <form
      onSubmit={handleVerify}
      className="mx-auto mt-20 flex max-w-sm flex col gap-4"
    >
      <h1 className="text-xl font-semibold">Verificación en dos pasos</h1>
      <p className="text-sm text-muted-foreground">
        {useBackup
          ? "Introduce uno de tus códigos de respaldo."
          : "Introduce el código de tu app autenticadora"}
      </p>
      <Input
        value={code}
        onChange={(e) => setCode(e.target.value)}
        inputMode={useBackup ? "text" : "numeric"}
        placeholder={useBackup ? "Código de respaldo" : "123456"}
        autoFocus
      />
      {error && <p className="text-sm text-red-500">{error}</p>}
      <Button type="submit" disabled={loading}>
        Verificar
      </Button>
      <Button
        type="button"
        variant="link"
        onClick={() => setBackup(!useBackup)}
      >
        {useBackup ? "Usar app autenticadora" : "Usar código de respaldo"}
      </Button>
    </form>
  );
}
