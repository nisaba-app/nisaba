import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import Image from "next/image";
import Link from "next/link";
import { cn } from "../../lib/utils";

export const logoVariants = cva(
  "inline-flex items-center justify-center py-1 px-2 gap-3 text-primary font-medium h-10",
  {
    variants: {
      variant: {
        both: "",
        iconOnly: "",
        typeOnly: "",
      },
    },
    defaultVariants: {
      variant: "both",
    },
  },
);

export interface LogoProps
  extends
    React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof logoVariants> {
  label?: string;
}

export const Logo = React.forwardRef<HTMLDivElement, LogoProps>(
  (
    {
      variant = "both",
      label = process.env.NEXT_PUBLIC_PAGE_TITLE,
      className,
      ...props
    },
    ref,
  ) => {
    const icon = (
      <Image
        src="/logo.png"
        alt=""
        aria-hidden
        width={363}
        height={482}
        className="h-9 w-auto"
        priority
        unoptimized
      />
    );

    const type = (
      <span className="font-sans text-base font-semibold text-primary leading-none">
        {label}
      </span>
    );

    const showIcon = variant === "iconOnly" || variant === "both";
    const showType = variant === "typeOnly" || variant === "both";

    return (
      <Link href="/" className="no-underline">
        <div
          ref={ref}
          role="img"
          aria-label={label}
          className={cn(logoVariants({ variant }), className)}
          {...props}
        >
          {showIcon && icon}
          {showType && type}
        </div>
      </Link>
    );
  },
);

Logo.displayName = "Logo";
