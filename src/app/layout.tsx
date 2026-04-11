import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import MainProviders from "@/Providers/MainProviders";
import { Toaster } from "sonner";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Online Assessment Platform",
  description:
    "Simplified online assessment platform for employers and candidates.",
  icons: {
    icon: "/images/logo.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${inter.variable} antialiased`}>
        <MainProviders>{children}</MainProviders>
        <Toaster position="top-right" richColors closeButton />
      </body>
    </html>
  );
}
