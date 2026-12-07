"use client";

import { Button } from "@/components/ui/button";
import { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import TwoFactorSettings from "./two-factor-setting";
import { authClient } from "@/lib/auth-client";

export default function TwoFactorForm() {
  const { data: session } = authClient.useSession();
  const enabled = session?.user.twoFactorEnabled;
  const [isOpen, setIsOpen] = useState<boolean>(false);

  return (
    <div className="flex flex-col items-end gap-4">
      <div className="flex items-center gap-2">
        <span className="text-xs text-muted-foreground">
          {enabled ? "Enabled" : "Off"}
        </span>
        <Button
          type="button"
          variant="outline"
          className="shrink w-min"
          aria-label={`Manage two-factor authentication, currently ${
            enabled ? "enabled" : "off"
          }`}
          aria-expanded={isOpen}
          aria-controls="two-factor-panel"
          onClick={() => setIsOpen(!isOpen)}
        >
          <span>Manage</span>
          {isOpen ? <ChevronUp /> : <ChevronDown />}
        </Button>
      </div>

      <div id="two-factor-panel" hidden={!isOpen} className="w-full max-w-sm">
        <TwoFactorSettings />
      </div>
    </div>
  );
}
