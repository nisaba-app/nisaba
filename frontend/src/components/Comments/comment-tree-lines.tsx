import { cn } from "cn";

export function TreeLine(props: React.ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "pointer-events-none absolute w-px bg-border",
        props.className,
      )}
    />
  );
}

export function TreeHook(props: React.ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "pointer-events-none w-5 sm:w-10 h-10 border-b border-l absolute rounded-bl-3xl",
        props.className,
      )}
    />
  );
}
