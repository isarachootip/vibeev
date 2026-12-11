import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { MobileAppShell } from "@/components/layout/mobile-app-shell";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "ilife-charger - FAST. CLEAN. ALWAYS ON. | แอปชาร์จรถยนต์ไฟฟ้าอัจฉริยะ",
  description:
    "ilife-charger แพลตฟอร์มชาร์จรถยนต์ไฟฟ้าอัจฉริยะผ่าน LINE LIFF & PWA ชำระเงิน PromptPay และแจ้งปัญหาผ่าน LINE Official Account",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: "#ffffff",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="th"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-white text-slate-900 selection:bg-[#249cd4]/20 selection:text-[#0f172a]">
        <MobileAppShell>{children}</MobileAppShell>
      </body>
    </html>
  );
}
