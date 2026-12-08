import type { Metadata } from "next";
import { SessionProvider } from "next-auth/react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import CartSyncProvider from "@/components/CartSyncProvider";
import "./globals.css";

export const metadata: Metadata = {
  title: process.env.NEXT_PUBLIC_STORE_NAME || "My Ecommerce Store",
  description: "Full-stack Next.js E-commerce Application",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col bg-gray-50 text-gray-900">
        <SessionProvider>
          <CartSyncProvider>
            <Navbar />
            <main className="flex-1">{children}</main>
            <Footer />
          </CartSyncProvider>
        </SessionProvider>
      </body>
    </html>
  );
}
