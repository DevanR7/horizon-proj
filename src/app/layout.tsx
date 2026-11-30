import { Suspense } from "react";
import type { Metadata, Viewport } from "next";
import Script from "next/script";
import localFont from "next/font/local";
import { ThemeProvider } from "@/components/theme/ThemeProvider";
import { LanguageProvider } from "@/context/LanguageContext";
import { Toaster } from "@/components/ui/Toast";
import { RouteProgressBar } from "@/components/ui/RouteProgressBar";
import { AnalyticsTracker } from "@/components/analytics/AnalyticsTracker";
import { getSiteUrl } from "@/lib/utils";
import "@/lib/pointer-patch";
import "./globals.css";

const plusJakartaSans = localFont({
  src: "../fonts/PlusJakartaSans-Variable.woff2",
  variable: "--font-sans-local",
  display: "swap",
  weight: "200 800",
  preload: true,
});

const geistSans = localFont({
  src: "../fonts/Geist-Variable.woff2",
  variable: "--font-geist-local",
  display: "swap",
  weight: "100 900",
  preload: true,
});

const geistMono = localFont({
  src: "../fonts/GeistMono-Variable.woff2",
  variable: "--font-mono-local",
  display: "swap",
  weight: "100 900",
  preload: false,
});

export const viewport: Viewport = {
  themeColor: "#0b0f17",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl("http://localhost:3000")),
  title: {
    default: "Devan Ramiro Putra | Full-Stack Software Engineer",
    template: "%s | Horizon",
  },
  description: "Personal developer portfolio, systems architecture, and engineering case studies.",
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
    apple: "/favicon.svg",
  },
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Horizon",
  },
  openGraph: {
    type: "website",
    locale: "id_ID",
    alternateLocale: "en_US",
    url: "/",
    siteName: "Horizon",
    title: "Devan Ramiro Putra | Full-Stack Software Engineer",
    description:
      "Personal developer portfolio, systems architecture, and engineering case studies.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Devan Ramiro Putra | Full-Stack Software Engineer",
    description:
      "Personal developer portfolio, systems architecture, and engineering case studies.",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`dark ${plusJakartaSans.variable} ${geistSans.variable} ${geistMono.variable}`}
      suppressHydrationWarning
    >
      <body className="min-h-screen flex flex-col font-sans antialiased" suppressHydrationWarning>
        <Script
          id="theme-initializer"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var stored=localStorage.getItem('horizon-theme');var theme=stored==='light'?'light':'dark';document.documentElement.classList.remove('dark','light');document.documentElement.classList.add(theme);var savedLang=localStorage.getItem('horizon-lang');var lang=(savedLang==='id'||savedLang==='en')?savedLang:(navigator.language&&navigator.language.toLowerCase().indexOf('id')===0?'id':'en');document.documentElement.lang=lang;}catch(e){}})();`,
          }}
        />
        <Script
          id="pointer-capture-patch"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{
            __html: `(function(){if(typeof window!=='undefined'&&typeof Element!=='undefined'&&Element.prototype.releasePointerCapture){var orig=Element.prototype.releasePointerCapture;Element.prototype.releasePointerCapture=function(id){try{if(this.hasPointerCapture&&this.hasPointerCapture(id)){return orig.call(this,id);}}catch(err){if(err&&err.name!=='NotFoundError')throw err;}};}})();`,
          }}
        />
        <ThemeProvider>
          <LanguageProvider>
            <Suspense fallback={null}>
              <RouteProgressBar />
            </Suspense>
            <AnalyticsTracker />
            {children}
            <Toaster />
          </LanguageProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
