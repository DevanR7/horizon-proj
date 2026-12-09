import type { Metadata } from "next";
import { AdminTranslationsProvider } from "@/context/AdminTranslationsProvider";

export const metadata: Metadata = {
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Project Horizon",
  },
};

export default function AdminRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <AdminTranslationsProvider>{children}</AdminTranslationsProvider>;
}

