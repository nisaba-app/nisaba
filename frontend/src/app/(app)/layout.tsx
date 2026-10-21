import { NavBar } from "@/components/navBar/navBar";

export default function Layout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <>
      <NavBar />
      <main className="pt-(--header-height) max-w-4xl mx-auto px-6">
        {children}
      </main>
    </>
  );
}
