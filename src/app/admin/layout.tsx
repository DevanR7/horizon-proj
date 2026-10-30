import { AdminTranslationsProvider } from "@/context/AdminTranslationsProvider";

export default function AdminRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <AdminTranslationsProvider>{children}</AdminTranslationsProvider>;
}

