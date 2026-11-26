"use client";

import React from "react";
import { ResultSearchControls } from "./ResultSearchControls";

export function ResultsSearchPanel() {
  const [open, setOpen] = React.useState(false);
  const panelId = React.useId();

  return (
    <div className="sticky top-(--header-height) z-40 border-b bg-background">
      <div className="flex justify-center items-center px-2 py-2">
        <button
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpen((o) => !o)}
          className="rounded border px-3 py-1.5 text-sm font-medium"
        >
          {open ? "Hide filters" : "Modify search"}
        </button>
      </div>

      {/* Siempre montado: así no se pierde el estado `added` de los campos
          que el usuario ha abierto pero aún no tienen valores. */}
      <div
        id={panelId}
        hidden={!open}
        className="max-h-[60vh] overflow-y-auto px-2 pb-3"
      >
        <ResultSearchControls />
      </div>
    </div>
  );
}
