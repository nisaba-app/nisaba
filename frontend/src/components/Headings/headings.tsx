import { cva, VariantProps } from "class-variance-authority";
import { cn } from "cn";

const headingVariants = cva("mb-[0.5lh] mt-[1lh]", {
  variants: {
    variant: { sans: "font-sans", serif: "font-serif" },
    size: {
      base: "text-base",
      lg: "text-lg",
      xl: "text-xl",
      "2xl": "text-2xl",
      "3xl": "text-3xl",
      "4xl": "text-4xl",
      "5xl": "text-5xl",
      "6xl": "text-6xl",
      "7xl": "text-7xl",
      "8xl": "text-8xl",
      "9xl": "text-9xl",
    },
  },
});

function H1({
  className,
  variant = "sans",
  size = "4xl",
  italic = false,
  bold = false,
  children,
  ...props
}: React.ComponentProps<"h1"> &
  VariantProps<typeof headingVariants> & { italic?: boolean; bold?: boolean }) {
  return (
    <h1
      className={cn(
        { italic: italic, "font-bold": bold },
        headingVariants({ variant, size, className }),
      )}
      {...props}
    >
      {children}
    </h1>
  );
}

function H2({
  className,
  variant = "sans",
  size = "2xl",
  italic = false,
  bold = false,
  children,
  ...props
}: React.ComponentProps<"h2"> &
  VariantProps<typeof headingVariants> & { italic?: boolean; bold?: boolean }) {
  return (
    <h2
      className={cn(
        { italic: italic, "font-bold": bold },
        headingVariants({ variant, size, className }),
      )}
      {...props}
    >
      {children}
    </h2>
  );
}

function H3({
  className,
  variant = "sans",
  size = "xl",
  children,
  ...props
}: React.ComponentProps<"h3"> & VariantProps<typeof headingVariants>) {
  return (
    <h3
      className={cn(headingVariants({ variant, size, className }))}
      {...props}
    >
      {children}
    </h3>
  );
}

function H4({
  className,
  variant = "sans",
  size = "xl",
  children,
  ...props
}: React.ComponentProps<"h4"> & VariantProps<typeof headingVariants>) {
  return (
    <h4
      className={cn(headingVariants({ variant, size, className }))}
      {...props}
    >
      {children}
    </h4>
  );
}

function H5({
  className,
  variant = "sans",
  size = "lg",
  children,
  ...props
}: React.ComponentProps<"h5"> & VariantProps<typeof headingVariants>) {
  return (
    <h5
      className={cn(headingVariants({ variant, size, className }))}
      {...props}
    >
      {children}
    </h5>
  );
}

function H6({
  className,
  variant = "sans",
  size = "base",
  children,
  ...props
}: React.ComponentProps<"h6"> & VariantProps<typeof headingVariants>) {
  return (
    <h6
      className={cn(headingVariants({ variant, size, className }))}
      {...props}
    >
      {children}
    </h6>
  );
}

export { H1, H2, H3, H4, H5, H6 };
