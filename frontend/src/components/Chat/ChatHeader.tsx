import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

type ChatHeaderProps = {
  /** Optional leading action, e.g. a back button. Should fill the header height. */
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  contentClassName?: string;
};

export function ChatHeader({
  action,
  children,
  className,
  contentClassName,
}: ChatHeaderProps) {
  return (
    <header
      className={cn("flex h-16 shrink-0 items-stretch border-b", className)}
    >
      {action}
      <div className={cn("flex min-w-0 flex-1 items-center", contentClassName)}>
        {children}
      </div>
    </header>
  );
}
