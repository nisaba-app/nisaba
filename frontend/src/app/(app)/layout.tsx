import Footer from "@/components/Footer/footer";
import { NavBar } from "@/components/navBar/navBar";

export default function Layout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <>
      <NavBar />
      <main className="pt-(--header-height) max-w-6xl mx-auto px-6 phone:px-2">
        {children}
      </main>
      <Footer />
    </>
  );
}
