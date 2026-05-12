import type { Metadata } from "next";
import { Cairo } from "next/font/google";
import "./globals.css";
import LayoutClient from "../components/LayoutClient";

const cairo = Cairo({
  variable: "--font-sans",
  subsets: ["latin", "arabic"],
  weight: ["300", "400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Amirecano - نظام محاسبة",
  description: "تطبيق محاسبي لإدارة فواتير المقهى والتقارير المالية",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl" className={`${cairo.variable} h-full antialiased`} suppressHydrationWarning>
      <body className="min-h-screen flex">
        <LayoutClient>{children}</LayoutClient>
      </body>
    </html>
  );
}
