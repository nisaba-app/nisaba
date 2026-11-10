import Link from "next/link";
import { Button, buttonVariants } from "../ui/button";

export default function ExportDataButton() {
  return (
    <div>
      <p className="text-sm text-muted-foreground mb-2">
        Download a copy of your data (profile, comments, discussions,
        favourites, messages sent and sessions) in a JSON format
      </p>
      <Link
        href={`${process.env.NEXT_PUBLIC_APP_URL}/api/me/export`}
        className={buttonVariants({ variant: "default" })}
      >
        Download my data
      </Link>
    </div>
  );
}
