import type { Metadata } from "next";
import { Noto_Sans_Thai as NotoSansThai } from "next/font/google";
import "./globals.css";
import NavBar from "./components/Navbar";
import BottomNav from "./components/BottomNav";
import SmoothScroll from "./components/SmoothScroll";
import { ThemeProvider } from "./components/theme-provider";
import { Toaster } from "@/components/ui/sonner";
import { NextIntlClientProvider } from "next-intl";

// The one typeface for the whole site (Thai + Latin): body, headings (`font-display`) and the small
// mono-style labels (`font-mono`) all point at it through globals.css.
const notoSansThai = NotoSansThai({
  weight: ["400", "500", "600", "700"],
  subsets: ["thai", "latin"],
  display: "swap",
  variable: "--font-noto-thai",
});

export const metadata: Metadata = {
  title: "Kitsada Butnam - Portfolio",
  description:
    "A dedicated Full-stack Developer passionate about building robust and user-friendly web applications. Proficient in both front-end and back-end technologies, I thrive on bringing ideas to life from concept to deployment.",
  icons: {
    icon: "favicon.png",
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning className={notoSansThai.variable}>
      <body className={`${notoSansThai.className} antialiased`}>
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem disableTransitionOnChange>
          <NextIntlClientProvider>
            <header>
              <NavBar />
            </header>
            <main>{children}</main>
            <BottomNav />
            <SmoothScroll />
            <Toaster position="top-center" richColors />
          </NextIntlClientProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
