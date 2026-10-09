import * as React from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

function Collapsible({
  open,
  onOpenChange,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement> & {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}) {
  const [isOpen, setIsOpen] = React.useState(open ?? false);
  const [syncedOpen, setSyncedOpen] = React.useState(open);

  // Adjust-during-render: a controlled `open` change has to land before the
  // subtree reads it, and doing it in an effect would paint one frame stale
  // (and cascade an extra render).
  if (open !== undefined && open !== syncedOpen) {
    setSyncedOpen(open);
    setIsOpen(open);
  }

  const handleToggle = () => {
    const next = !isOpen;
    setIsOpen(next);
    onOpenChange?.(next);
  };

  return (
    <div data-state={isOpen ? "open" : "closed"} {...props}>
      {React.Children.map(children, (child) => {
        if (React.isValidElement(child) && child.type === CollapsibleTrigger) {
          return React.cloneElement(
            child as React.ReactElement<
              React.ButtonHTMLAttributes<HTMLButtonElement>
            >,
            {
              onClick: handleToggle,
              "aria-expanded": isOpen,
            },
          );
        }
        if (React.isValidElement(child) && child.type === CollapsibleContent) {
          return React.cloneElement(
            child as React.ReactElement<{ open?: boolean }>,
            {
              open: isOpen,
            },
          );
        }
        return child;
      })}
    </div>
  );
}

function CollapsibleTrigger({
  className,
  children,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      className={cn(
        "flex w-full items-center justify-between rounded-md px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
        className,
      )}
      {...props}
    >
      <span>{children}</span>
      <ChevronDown
        className={cn(
          "ml-2 h-4 w-4 shrink-0 transition-transform duration-200",
          props["aria-expanded"] ? "rotate-180" : "rotate-0",
        )}
      />
    </button>
  );
}

function CollapsibleContent({
  className,
  open,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement> & { open?: boolean }) {
  return (
    <div
      className={cn(
        "overflow-hidden transition-all duration-300 ease-in-out",
        open ? "max-h-[500px] opacity-100" : "max-h-0 opacity-0",
        className,
      )}
      {...props}
    >
      <div className="py-2">{children}</div>
    </div>
  );
}

export { Collapsible, CollapsibleTrigger, CollapsibleContent };
