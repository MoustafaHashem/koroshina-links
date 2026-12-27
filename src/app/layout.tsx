import type { Metadata, Viewport } from "next";
import { Cairo } from "next/font/google";
import "./globals.css";

const cairo = Cairo({
  subsets: ["arabic", "latin"],
  weight: ["400", "600", "700", "800"],
  variable: "--font-cairo",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Koroshina by Dina Omar | كروشينا — Keep It Simple",
  description: "بدأنا معاكوا من 2017 ومكملين بيكو إن شاء الله 😍❤️",
  icons: {
    icon: "/images/logo.png",
  },
};

export const viewport: Viewport = {
  themeColor: "#FAF7F2",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl" className={cairo.variable} suppressHydrationWarning>
      <body
        suppressHydrationWarning
        className="min-h-screen bg-[#FAF7F2] text-[#2D2430] antialiased selection:bg-[#5B2C6F]/20 selection:text-[#3B1D4A]"
      >
        {children}
      </body>
    </html>
  );
}
