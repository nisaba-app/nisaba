import Footer from "@/components/Footer/footer";
import { NavBar } from "@/components/navBar/navBar";
import BackNavigation from "@/components/Navigation/back-navigation";

export default function Layout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="min-h-screen flex flex-col">
      <NavBar />
      <main className="shrink-0 grow pt-(--header-height) pb-10 w-full max-w-6xl mx-auto px-6 phone:px-2 flex flex-col gap-3">
        <div className="hidden md:block">
          <BackNavigation />
        </div>
        {children}
      </main>
      <Footer />
    </div>
  );
}
