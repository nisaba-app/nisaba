import { H2 } from "@/components/Headings/headings";
import { cn } from "cn";

export function SettingsCard({
  id,
  title,
  description,
  children,
}: {
  id: string;
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <section
      aria-labelledby={`${id}-title`}
      className="overflow-hidden rounded-md border border-border bg-card"
    >
      <header className="border-b border-border bg-muted/30 px-4 py-4 sm:px-6">
        <H2 id={`${id}-title`} className="m-0 text-xl">
          {title}
        </H2>
        {description && (
          <p className="mt-1 text-sm text-muted-foreground">{description}</p>
        )}
      </header>
      <div>{children}</div>
    </section>
  );
}

export function SettingsRow({
  id,
  title,
  description,
  destructive = false,
  align = "start",
  children,
}: {
  id: string;
  title: string;
  description?: string;
  destructive?: boolean;
  align?: "start" | "end";
  children: React.ReactNode;
}) {
  return (
    <section
      aria-labelledby={`${id}-title`}
      aria-describedby={description ? `${id}-description` : undefined}
      className={cn(
        "grid gap-4 border-t border-border px-4 py-5 first:border-t-0 sm:grid-cols-[minmax(10rem,14rem)_minmax(0,1fr)] sm:px-6",
        destructive &&
          "border-t-2! border-t-destructive/30! bg-destructive-tint/40",
      )}
    >
      <div className="min-w-0">
        <h3
          id={`${id}-title`}
          className={cn(
            "text-sm font-medium",
            destructive && "text-destructive",
          )}
        >
          {title}
        </h3>
        {description && (
          <p
            id={`${id}-description`}
            className="mt-1 text-sm text-muted-foreground"
          >
            {description}
          </p>
        )}
      </div>
      <div
        className={cn(
          "min-w-0",
          align === "end" && "flex items-center justify-end",
        )}
      >
        {children}
      </div>
    </section>
  );
}
