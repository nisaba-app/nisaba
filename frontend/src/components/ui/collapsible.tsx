"use client";

import * as React from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

type CollapsibleContextValue = {
  open: boolean;
  toggle: () => void;
};

const CollapsibleContext = React.createContext<CollapsibleContextValue | null>(
  null,
);

function useCollapsible() {
  const context = React.useContext(CollapsibleContext);

  if (!context) {
    throw new Error(
      "Collapsible components must be used within <Collapsible>.",
    );
  }

  return context;
}

function Collapsible({
  open,
  defaultOpen = false,
  onOpenChange,
  children,
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement> & {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
}) {
  const isControlled = open !== undefined;
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen);
  const isOpen = isControlled ? open : uncontrolledOpen;

  const handleToggle = () => {
    const next = !isOpen;

    if (!isControlled) {
      setUncontrolledOpen(next);
    }

    onOpenChange?.(next);
  };

  return (
    <CollapsibleContext.Provider value={{ open: isOpen, toggle: handleToggle }}>
      <div
        data-state={isOpen ? "open" : "closed"}
        className={cn(className)}
        {...props}
      >
        {children}
      </div>
    </CollapsibleContext.Provider>
  );
}

function CollapsibleTrigger({
  className,
  children,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  const { open, toggle } = useCollapsible();

  return (
    <button
      type="button"
      {...props}
      aria-expanded={open}
      onClick={toggle}
      className={cn(
        "flex w-full items-center justify-between rounded-md px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
        className,
      )}
    >
      <span>{children}</span>
      <ChevronDown
        className={cn(
          "ml-2 h-4 w-4 shrink-0 transition-transform duration-200",
          open ? "rotate-180" : "rotate-0",
        )}
      />
    </button>
  );
}

function CollapsibleContent({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  const { open } = useCollapsible();

  return (
    <div
      className={cn(
        "overflow-hidden transition-all duration-300 ease-in-out",
        open ? "max-h-125 opacity-100" : "max-h-0 opacity-0",
        className,
      )}
      {...props}
    >
      <div className="py-2">{children}</div>
    </div>
  );
}

export { Collapsible, CollapsibleTrigger, CollapsibleContent };
