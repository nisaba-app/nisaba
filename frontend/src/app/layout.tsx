import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { cn } from "@/lib/utils";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "@/components/ui/toast";
import { OnlinePresence } from "@/components/Presence/online-presence";
import { ChatDrawerProvider } from "@/components/Chat/ChatDrawer";
import { ThemeProvider } from "@/components/Theme/theme-provider";

// Self-hosted so the container does not need outbound access to Google Fonts.
const inter = localFont({
  src: "../../public/fonts/inter-latin.woff2",
  variable: "--font-inter",
  weight: "100 900",
  display: "swap",
});

const ebGaramond = localFont({
  src: [
    {
      path: "../../public/fonts/eb-garamond-latin.woff2",
      weight: "400 800",
      style: "normal",
    },
    {
      path: "../../public/fonts/eb-garamond-italic-latin.woff2",
      weight: "400 800",
      style: "italic",
    },
  ],
  variable: "--font-eb-garamond",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    template: `%s | ${process.env.NEXT_PUBLIC_PAGE_TITLE}`,
    default: process.env.NEXT_PUBLIC_PAGE_TITLE!,
  },
  description:
    "A social network where readers connect, discover books, share reviews and join the conversation.",
  icons: {
    icon: "/logo.png",
    shortcut: "/logo.png",
    apple: "/logo.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={cn(
        "h-full",
        "antialiased",
        ebGaramond.variable,
        "font-sans",
        inter.variable,
      )}
      suppressHydrationWarning
    >
      <body className="min-h-screen">
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <TooltipProvider>
            <OnlinePresence>
              <ChatDrawerProvider>{children}</ChatDrawerProvider>
            </OnlinePresence>
            <Toaster />
          </TooltipProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
