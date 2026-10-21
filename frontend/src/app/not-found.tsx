import { NavBar } from "@/components/navBar/navBar";
import Link from "next/link";

export default function NotFound() {
  return (
    <>
      <NavBar />
      <div className="pt-(--header-height)">
        <h2>Not Found</h2>
        <p>Could not find requested resource</p>
        <Link href="/">Return Home</Link>
      </div>
    </>
  );
}
