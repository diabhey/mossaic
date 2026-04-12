import type { Metadata } from "next";
import { APP_CONFIG } from "@/app-config";
import "@/styles/globals.css";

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
    <html lang="en">
      <body className="min-h-screen bg-neutral-950 text-white antialiased">
        {children}
      </body>
    </html>
  );
}
