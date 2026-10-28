import { Suspense } from "react";
import type { Metadata } from "next";
import Script from "next/script";
import localFont from "next/font/local";
import { ThemeProvider } from "@/components/theme/ThemeProvider";
import { LanguageProvider } from "@/context/LanguageContext";
import { Toaster } from "@/components/ui/Toast";
import { RouteProgressBar } from "@/components/ui/RouteProgressBar";
import { AnalyticsTracker } from "@/components/analytics/AnalyticsTracker";
import "@/lib/pointer-patch";
import "./globals.css";

const plusJakartaSans = localFont({
  src: "../fonts/PlusJakartaSans-Variable.woff2",
  variable: "--font-sans-local",
  display: "swap",
  weight: "200 800",
  preload: false,
});

const geistSans = localFont({
  src: "../fonts/Geist-Variable.woff2",
  variable: "--font-geist-local",
  display: "swap",
  weight: "100 900",
  preload: false,
});

const geistMono = localFont({
  src: "../fonts/GeistMono-Variable.woff2",
  variable: "--font-mono-local",
  display: "swap",
  weight: "100 900",
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  title: "Project Horizon Arc | Developer Portfolio & CMS Management",
  description: "Executive developer portfolio and headless CMS powered by Next.js & Prisma Postgres",
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/Horizon-Logo-White.png", type: "image/png" },
    ],
    shortcut: "/favicon.svg",
    apple: "/Horizon-Logo-White.png",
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
      <head>
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
        <link rel="apple-touch-icon" href="/Horizon-Logo-White.png" />
      </head>
      <body className="min-h-screen flex flex-col font-sans antialiased" suppressHydrationWarning>
        <Script
          id="theme-initializer"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var stored=localStorage.getItem('horizon-theme');var theme=stored==='light'?'light':'dark';document.documentElement.classList.remove('dark','light');document.documentElement.classList.add(theme);}catch(e){}})();`,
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
