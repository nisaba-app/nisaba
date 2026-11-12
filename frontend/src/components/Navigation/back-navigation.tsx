"use client";

import { ChevronLeft } from "lucide-react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function BackNavigation({
  label = "Back",
  className,
}: {
  label?: string;
  className?: string;
}) {
  const router = useRouter();

  return (
    <Button
      type="button"
      variant="outline"
      size="xl"
      onClick={() => router.back()}
      className={cn("w-full justify-start sm:w-fit", className)}
    >
      <ChevronLeft aria-hidden />
      <span>{label}</span>
    </Button>
  );
}
