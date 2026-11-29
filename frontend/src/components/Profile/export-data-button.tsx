import Link from "next/link";
import { buttonVariants } from "../ui/button";

export default function ExportDataButton() {
  return (
    <Link
      href="/api/me/export"
      className={buttonVariants({ variant: "default" })}
      aria-describedby="export-description"
    >
      Download my data
    </Link>
  );
}
