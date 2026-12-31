import type { Metadata } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import { AppBreadcrumbs } from "@/components/layout/AppBreadcrumbs";
import { Footer } from "@/components/layout/Footer";
import { LanguageProvider } from "@/components/i18n/LanguageProvider";
import { getRequestLocale } from "@/lib/i18n/server";
import { Header } from "@/components/layout/Header";
import { getSessionContext } from "@/lib/auth/session";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-display",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://relieflink-bd.vercel.app"),
  title: "ReliefLink — Disaster Relief Coordination Platform",
  description:
    "Shared relief coordination platform across NGOs, volunteer groups, and local administration (SDG 17 — Target 17.17).",
  openGraph: {
    title: "ReliefLink — Disaster Relief Coordination Platform",
    description:
      "Shared relief coordination platform across NGOs, volunteer groups, and local administration (SDG 17 — Target 17.17).",
    url: "https://relieflink-bd.vercel.app",
    siteName: "ReliefLink",
    type: "website",
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [session, locale] = await Promise.all([
    getSessionContext(),
    getRequestLocale(),
  ]);

  return (
    <html
      lang={locale}
      className={`${inter.variable} ${plusJakartaSans.variable} light`}
      data-theme="light"
    >
      <head>
        <link
          rel="preconnect"
          href="https://fonts.maateen.me"
          crossOrigin="anonymous"
        />
        <link rel="dns-prefetch" href="https://fonts.maateen.me" />
        <link
          rel="preload"
          href="https://fonts.maateen.me/solaiman-lipi/solaimanlipi-normal-v1.0.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
        <link
          rel="preload"
          href="https://fonts.maateen.me/solaiman-lipi/solaimanlipi-bold-v1.0.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
      </head>
      <body className="site-backdrop min-h-screen overflow-x-clip font-sans text-foreground antialiased">
        <LanguageProvider initialLocale={locale}>
          <div className="flex min-h-screen flex-col overflow-x-clip">
            <Header
              session={
                session
                  ? {
                      email: session.email,
                      fullName: session.fullName,
                      role: session.role,
                      orgName: session.orgName,
                    }
                  : null
              }
            />
            <main className="mx-auto w-full min-w-0 max-w-[1360px] flex-1 px-3.5 py-5 sm:px-6 sm:py-8 lg:px-8">
              <AppBreadcrumbs />
              {children}
            </main>
            <Footer />
          </div>
        </LanguageProvider>
      </body>
    </html>
  );
}
