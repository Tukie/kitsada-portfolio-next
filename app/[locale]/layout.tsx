import type { Metadata } from "next";
import { Noto_Sans_Thai as NotoSansThai } from "next/font/google";
import { notFound } from "next/navigation";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { SITE_URL } from "@/lib/site";
import "./globals.css";
import NavBar from "./components/Navbar";
import BottomNav from "./components/BottomNav";
import SmoothScroll from "./components/SmoothScroll";
import { ThemeProvider } from "./components/theme-provider";

// The one typeface for the whole site (Thai + Latin): body, headings (`font-display`) and the small
// mono-style labels (`font-mono`) all point at it through globals.css.
const notoSansThai = NotoSansThai({
  weight: ["400", "500", "600", "700"],
  subsets: ["thai", "latin"],
  display: "swap",
  variable: "--font-noto-thai",
});

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: LayoutProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Metadata" });
  return {
    metadataBase: new URL(SITE_URL),
    title: t("title"),
    description: t("description"),
    icons: { icon: "/favicon.png" },
    alternates: {
      canonical: `/${locale}`,
      languages: Object.fromEntries(routing.locales.map((l) => [l, `/${l}`])),
    },
    openGraph: {
      type: "website",
      url: `/${locale}`,
      siteName: t("title"),
      title: t("title"),
      description: t("description"),
      locale: locale === "th" ? "th_TH" : "en_US",
      images: [{ url: "/profile.png" }],
    },
  };
}

export default async function RootLayout({ children, params }: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  // Lets the pages under this layout render statically for each locale.
  setRequestLocale(locale);

  return (
    <html lang={locale} suppressHydrationWarning className={notoSansThai.variable}>
      <body className={`${notoSansThai.className} antialiased`}>
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem disableTransitionOnChange>
          <NextIntlClientProvider>
            <header>
              <NavBar />
            </header>
            <main>{children}</main>
            <BottomNav />
            <SmoothScroll />
          </NextIntlClientProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
