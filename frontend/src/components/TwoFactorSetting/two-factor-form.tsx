"use client";

import { Button } from "@/components/ui/button";
import { FieldGroup, FieldLabel } from "@/components/ui/field";
import { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import TwoFactorSettings from "./TwoFactorSetting";
import { authClient } from "@/lib/auth-client";

export default function TwoFactorForm() {
  const { data: session } = authClient.useSession();
  const enabled = session?.user.twoFactorEnabled;
  const [isOpen, setIsOpen] = useState<boolean>(false);

  return (
    <FieldGroup className="gap-4">
      <div className="flex sm:flex-row justify-between">
        <FieldLabel htmlFor="two-factor-settings">
          Two-factor authentication:
        </FieldLabel>
        <Button
          id="two-factor-settings"
          type="button"
          variant="outline"
          className="shrink w-min"
          onClick={() => setIsOpen(!isOpen)}
        >
          <span>{enabled ? "Disable" : "Enable"}</span>
          {isOpen ? <ChevronUp /> : <ChevronDown />}
        </Button>
      </div>

      {isOpen && <TwoFactorSettings />}
    </FieldGroup>
  );
}
