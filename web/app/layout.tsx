import type { Metadata } from "next";
import { Geist, Playfair_Display } from "next/font/google";
import { APP_CONFIG } from "@/app-config";
import "@/styles/globals.css";

const geist = Geist({
  subsets: ["latin"],
  variable: "--font-geist-sans",
  display: "swap",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  display: "swap",
});

export const metadata: Metadata = {
  title: APP_CONFIG.pageTitle,
  description: APP_CONFIG.pageDescription,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${geist.variable} ${playfair.variable} scroll-smooth`}>
      <body className="min-h-[100dvh] bg-[#fafaf8] font-sans text-neutral-900 antialiased">
        {children}
      </body>
    </html>
  );
}
