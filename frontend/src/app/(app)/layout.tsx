import Footer from "@/components/Footer/footer";
import { NavBar } from "@/components/navBar/navBar";

export default function Layout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="min-h-screen flex flex-col">
      <NavBar />
      <main className="pt-(--header-height) pb-10 w-full max-w-6xl mx-auto px-6 phone:px-2">
        {children}
      </main>
      <Footer />
    </div>
  );
}
