import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "group/badge inline-flex w-fit shrink-0 items-center justify-center gap-1 overflow-hidden rounded-sm border border-transparent px-2 text-xs font-medium whitespace-nowrap transition-colors focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 [&>svg]:pointer-events-none [&>svg]:size-3!",
  {
    variants: {
      variant: {
        default:
          "bg-primary-solid text-primary-solid-foreground [a]:hover:bg-primary-solid-hover",
        secondary:
          "bg-secondary text-secondary-foreground [a]:hover:bg-secondary-hover",
        destructive:
          "border-destructive/20 bg-destructive-tint text-destructive focus-visible:ring-destructive/20 dark:text-foreground dark:focus-visible:ring-destructive/40 [a]:hover:bg-destructive-tint-hover",
        constructive:
          "border-constructive/20 bg-constructive-tint text-constructive focus-visible:ring-constructive/20 dark:text-foreground dark:focus-visible:ring-constructive/40 [a]:hover:bg-constructive-tint-hover",
        outline:
          "border-border text-foreground [a]:hover:bg-muted [a]:hover:text-muted-foreground",
        ghost:
          "text-muted-foreground [a]:hover:bg-muted dark:[a]:hover:bg-muted/50",
        link: "text-primary underline-offset-4 [a]:hover:underline",
        user: "border-border/60 bg-secondary text-secondary-foreground",
        admin:
          "border-highlight/20 bg-highlight-subtle text-highlight dark:border-highlight/30",
      },
      size: {
        sm: "h-5",
        md: "h-6",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "sm",
    },
  },
);

function Badge({
  className,
  variant = "default",
  size = "sm",
  render,
  ...props
}: useRender.ComponentProps<"span"> & VariantProps<typeof badgeVariants>) {
  return useRender({
    defaultTagName: "span",
    props: mergeProps<"span">(
      {
        className: cn(badgeVariants({ variant, size }), className),
      },
      props,
    ),
    render,
    state: {
      slot: "badge",
      variant,
    },
  });
}

export { Badge, badgeVariants };
